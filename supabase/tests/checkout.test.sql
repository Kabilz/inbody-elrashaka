-- Checkout database tests. Runs as a signed-in customer inside one DO block and
-- always rolls back: success ends with the exception 'ALL CHECKOUT TESTS PASSED'.
-- Any other error is a failure.
do $$
declare
  v_user uuid := (select id from public.profiles where email = 'user@user.co');
  v_prod record;
  v_fee numeric;
  v_free numeric;
  v_res jsonb;
  v_order record;
  v_stock_before int;
  v_err text;
  v_coupon jsonb;
begin
  -- A product priced well under the free-shipping threshold, with stock
  select id, coalesce(sale_price, price) as unit, stock_quantity into v_prod
  from public.products where is_active and stock_quantity >= 5 order by coalesce(sale_price, price) limit 1;
  select (value->>'shipping_fee')::numeric, (value->>'free_shipping_over')::numeric into v_fee, v_free
  from public.site_settings where key = 'store';
  v_stock_before := v_prod.stock_quantity;

  insert into public.coupons (code, type, value, minimum_order, is_active) values ('TDDPCT10', 'percentage', 10, null, true);
  insert into public.coupons (code, type, value, minimum_order, is_active) values ('TDDMIN', 'fixed', 5, 100000, true);
  insert into public.coupons (code, type, value, is_active) values ('TDDSHIP', 'free_shipping', 0, true);

  -- Act as the customer
  perform set_config('request.jwt.claims', json_build_object('sub', v_user, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  -- 1. check_coupon returns the rule for a known code (any case) and null for unknown
  v_coupon := public.check_coupon('tddpct10');
  if v_coupon->>'type' <> 'percentage' or (v_coupon->>'value')::numeric <> 10 then raise exception 'FAIL 1: check_coupon %', v_coupon; end if;
  if public.check_coupon('NOPE-XYZ') is not null then raise exception 'FAIL 1b: unknown coupon should be null'; end if;

  -- 2. Order without coupon: shipping fee from settings, stock decremented
  v_res := public.place_order(
    jsonb_build_array(jsonb_build_object('product_id', v_prod.id, 'quantity', 2)),
    null,
    jsonb_build_object('full_name', 'عميل تجريبي', 'phone', '0500000000', 'city', 'الرياض', 'address_line1', 'حي النخيل')
  );
  select * into v_order from public.orders where id = (v_res->>'order_id')::uuid;
  if v_order.subtotal <> round(v_prod.unit * 2, 2) then raise exception 'FAIL 2a: subtotal % vs %', v_order.subtotal, v_prod.unit * 2; end if;
  if v_order.shipping_total <> (case when v_free > 0 and v_prod.unit * 2 >= v_free then 0 else v_fee end) then raise exception 'FAIL 2b: shipping %', v_order.shipping_total; end if;
  if v_order.total <> v_order.subtotal + v_order.shipping_total then raise exception 'FAIL 2c: total %', v_order.total; end if;
  if v_order.status <> 'pending' or v_order.payment_status <> 'pending' or v_order.user_id <> v_user then raise exception 'FAIL 2d: status/user'; end if;
  if (select count(*) from public.order_items where order_id = v_order.id) <> 1 then raise exception 'FAIL 2e: items'; end if;
  if (select stock_quantity from public.products where id = v_prod.id) <> v_stock_before - 2 then raise exception 'FAIL 2f: stock not decremented'; end if;
  if v_order.order_number is null then raise exception 'FAIL 2g: no order number'; end if;

  -- 3. Percentage coupon: discount applied and usage counted
  v_res := public.place_order(jsonb_build_array(jsonb_build_object('product_id', v_prod.id, 'quantity', 1)), 'TDDPCT10',
    jsonb_build_object('full_name', 'عميل', 'phone', '0500000000', 'city', 'جدة', 'address_line1', 'شارع'));
  select * into v_order from public.orders where id = (v_res->>'order_id')::uuid;
  if v_order.discount_total <> round(v_prod.unit * 0.10, 2) then raise exception 'FAIL 3a: discount %', v_order.discount_total; end if;
  if v_order.coupon_id is null then raise exception 'FAIL 3b: coupon not linked'; end if;
  reset role;
  if (select usage_count from public.coupons where code = 'TDDPCT10') <> 1 then raise exception 'FAIL 3c: usage not counted'; end if;
  execute 'set local role authenticated';

  -- 4. Free-shipping coupon zeroes shipping
  v_res := public.place_order(jsonb_build_array(jsonb_build_object('product_id', v_prod.id, 'quantity', 1)), 'TDDSHIP',
    jsonb_build_object('full_name', 'عميل', 'phone', '0500000000', 'city', 'جدة', 'address_line1', 'شارع'));
  if (select shipping_total from public.orders where id = (v_res->>'order_id')::uuid) <> 0 then raise exception 'FAIL 4: shipping not free'; end if;

  -- 5. Coupon below its minimum order is refused
  begin
    perform public.place_order(jsonb_build_array(jsonb_build_object('product_id', v_prod.id, 'quantity', 1)), 'TDDMIN',
      jsonb_build_object('full_name', 'عميل', 'phone', '0500000000', 'city', 'جدة', 'address_line1', 'شارع'));
    raise exception 'FAIL 5: minimum order not enforced';
  exception when others then
    get stacked diagnostics v_err = message_text;
    if v_err not like '%الحد الأدنى%' then raise exception 'FAIL 5: wrong error %', v_err; end if;
  end;

  -- 6. More than the stock is refused
  begin
    perform public.place_order(
      jsonb_build_array(jsonb_build_object('product_id', v_prod.id, 'quantity', (select stock_quantity from public.products where id = v_prod.id) + 1)),
      null, jsonb_build_object('full_name', 'عميل', 'phone', '0500000000', 'city', 'جدة', 'address_line1', 'شارع'));
    raise exception 'FAIL 6: ordering more than the stock was accepted';
  exception when others then
    get stacked diagnostics v_err = message_text;
    if v_err like 'FAIL%' then raise; end if;
    if v_err not like '%غير متوفر%' then raise exception 'FAIL 6: wrong error %', v_err; end if;
  end;

  -- 7. Missing address is refused
  begin
    perform public.place_order(jsonb_build_array(jsonb_build_object('product_id', v_prod.id, 'quantity', 1)), null, jsonb_build_object('full_name', ''));
    raise exception 'FAIL 7: empty address accepted';
  exception when others then
    get stacked diagnostics v_err = message_text;
    if v_err like 'FAIL%' then raise; end if;
  end;

  -- 8. Signed-out visitors cannot place orders
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
  begin
    perform public.place_order(jsonb_build_array(jsonb_build_object('product_id', v_prod.id, 'quantity', 1)), null,
      jsonb_build_object('full_name', 'x', 'phone', '0500000000', 'city', 'x', 'address_line1', 'x'));
    raise exception 'FAIL 8: anonymous order accepted';
  exception when others then
    get stacked diagnostics v_err = message_text;
    if v_err like 'FAIL%' then raise; end if;
  end;

  raise exception 'ALL CHECKOUT TESTS PASSED';
end $$;
