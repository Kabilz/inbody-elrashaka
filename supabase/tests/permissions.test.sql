-- Permission tests: what a signed-in customer must NOT be able to do.
-- Always rolls back; success ends with 'ALL PERMISSION TESTS PASSED'.
do $$
declare
  v_user uuid := (select id from public.profiles where email = 'user@user.co');
  v_err text;
  v_rows int;
  v_other uuid := (select id from public.profiles where email <> 'user@user.co' limit 1);
  v_own_order uuid;
  v_other_order uuid;
begin
  -- One order per account; explicit numbers so the live order sequence is not used up
  insert into public.orders (order_number, user_id, subtotal, total) overriding system value values (-1, v_user, 1, 1) returning id into v_own_order;
  insert into public.orders (order_number, user_id, subtotal, total) overriding system value values (-2, v_other, 1, 1) returning id into v_other_order;
  insert into public.order_items (order_id, product_name, quantity, price, total) values (v_own_order, 'own', 1, 1, 1), (v_other_order, 'other', 1, 1, 1);

  perform set_config('request.jwt.claims', json_build_object('sub', v_user, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  -- 1. A customer cannot promote themselves to admin
  begin
    update public.profiles set role = 'admin' where id = v_user;
    get diagnostics v_rows = row_count;
    if v_rows > 0 and (select role from public.profiles where id = v_user) = 'admin' then
      raise exception 'FAIL 1: customer made themselves admin';
    end if;
  exception when others then
    get stacked diagnostics v_err = message_text;
    if v_err like 'FAIL%' then raise; end if;
  end;

  -- 2. A customer can still edit their own name
  update public.profiles set full_name = 'اسم جديد' where id = v_user;
  get diagnostics v_rows = row_count;
  if v_rows <> 1 then raise exception 'FAIL 2: customer cannot edit own name'; end if;

  -- 3. A customer cannot write an order directly (only through place_order)
  begin
    insert into public.orders (user_id, subtotal, total) values (v_user, 1, 1);
    raise exception 'FAIL 3: direct order insert accepted';
  exception when others then
    get stacked diagnostics v_err = message_text;
    if v_err like 'FAIL%' then raise; end if;
  end;

  -- 4. A customer cannot read coupons or other people's data
  if (select count(*) from public.coupons) > 0 then raise exception 'FAIL 4a: coupons readable'; end if;
  if (select count(*) from public.profiles where id <> v_user) > 0 then raise exception 'FAIL 4b: other profiles readable'; end if;

  -- 5. A customer cannot change a product price
  update public.products set price = 1 where true;
  get diagnostics v_rows = row_count;
  if v_rows > 0 then raise exception 'FAIL 5: customer changed % product prices', v_rows; end if;

  -- 6. A customer sees their own orders and items, and nobody else's
  if v_other is null then raise exception 'FAIL 6: needs a second account'; end if;
  if not exists (select 1 from public.orders where id = v_own_order) then raise exception 'FAIL 6a: own order hidden'; end if;
  if not exists (select 1 from public.order_items where order_id = v_own_order) then raise exception 'FAIL 6b: own items hidden'; end if;
  if exists (select 1 from public.orders where user_id is distinct from v_user) then raise exception 'FAIL 6c: other orders readable'; end if;
  if exists (select 1 from public.order_items where order_id = v_other_order) then raise exception 'FAIL 6d: other items readable'; end if;

  -- 7. Signed-out visitors see no orders
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
  if exists (select 1 from public.orders) or exists (select 1 from public.order_items) then raise exception 'FAIL 7: visitor can read orders'; end if;

  raise exception 'ALL PERMISSION TESTS PASSED';
end $$;
