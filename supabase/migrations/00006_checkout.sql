-- Checkout: coupon lookup and order placement.
-- Prices, stock, coupons and shipping are all re-checked here, inside one
-- transaction, so a customer can never set their own price or overspend stock.
-- Same rules as src/lib/pricing.ts (the cart preview).

-- Look up one coupon by its exact code (case-insensitive). Customers cannot
-- read the coupons table, so they can only test codes they already know.
create or replace function public.check_coupon(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'code', code, 'type', type, 'value', value, 'minimum_order', minimum_order,
    'usage_limit', usage_limit, 'usage_count', usage_count,
    'start_date', start_date, 'end_date', end_date, 'is_active', is_active)
  from public.coupons
  where upper(code) = upper(trim(p_code))
  limit 1;
$$;

create or replace function public.place_order(p_items jsonb, p_coupon text, p_address jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_item jsonb;
  v_qty int;
  v_prod record;
  v_lines jsonb := '[]'::jsonb;
  v_subtotal numeric := 0;
  v_discount numeric := 0;
  v_shipping numeric;
  v_fee numeric;
  v_free numeric;
  v_coupon record;
  v_ctype text;
  v_cid uuid;
  v_after numeric;
  v_order record;
begin
  if v_user is null then
    raise exception 'يجب تسجيل الدخول لإتمام الطلب';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'السلة فارغة';
  end if;

  if coalesce(trim(p_address->>'full_name'), '') = '' or coalesce(trim(p_address->>'phone'), '') = ''
     or coalesce(trim(p_address->>'city'), '') = '' or coalesce(trim(p_address->>'address_line1'), '') = '' then
    raise exception 'أكمل بيانات الشحن: الاسم والجوال والمدينة والعنوان';
  end if;

  -- Lines: price and stock come from the products table, never from the cart
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 99 then
      raise exception 'كمية غير صحيحة';
    end if;

    select id, name, price, sale_price, stock_quantity, stock_status, is_active into v_prod
    from public.products where id = (v_item->>'product_id')::uuid
    for update;

    if not found or not v_prod.is_active then
      raise exception 'أحد المنتجات لم يعد متوفراً، احذفه من السلة';
    end if;
    if v_prod.stock_status <> 'on_backorder' and coalesce(v_prod.stock_quantity, 0) < v_qty then
      raise exception 'الكمية المطلوبة من «%» غير متوفرة، المتاح % فقط', v_prod.name, greatest(coalesce(v_prod.stock_quantity, 0), 0);
    end if;

    v_lines := v_lines || jsonb_build_object(
      'product_id', v_prod.id, 'name', v_prod.name, 'qty', v_qty,
      'price', coalesce(v_prod.sale_price, v_prod.price), 'backorder', v_prod.stock_status = 'on_backorder');
    v_subtotal := v_subtotal + coalesce(v_prod.sale_price, v_prod.price) * v_qty;
  end loop;
  v_subtotal := round(v_subtotal, 2);

  -- Coupon
  if coalesce(trim(p_coupon), '') <> '' then
    select * into v_coupon from public.coupons where upper(code) = upper(trim(p_coupon)) for update;
    if not found or not coalesce(v_coupon.is_active, false) then
      raise exception 'رمز الخصم غير صالح';
    end if;
    if v_coupon.start_date is not null and v_coupon.start_date > now() then
      raise exception 'الكوبون لم يبدأ بعد';
    end if;
    if v_coupon.end_date is not null and v_coupon.end_date < now() then
      raise exception 'انتهت صلاحية الكوبون';
    end if;
    if v_coupon.usage_limit is not null and coalesce(v_coupon.usage_count, 0) >= v_coupon.usage_limit then
      raise exception 'تم استخدام هذا الكوبون بالكامل';
    end if;
    if v_coupon.minimum_order is not null and v_subtotal < v_coupon.minimum_order then
      raise exception 'الحد الأدنى للطلب لاستخدام هذا الكوبون % ر.س', v_coupon.minimum_order;
    end if;

    v_ctype := v_coupon.type;
    v_cid := v_coupon.id;

    if v_coupon.type = 'percentage' then
      v_discount := round(v_subtotal * v_coupon.value / 100, 2);
    elsif v_coupon.type = 'fixed' then
      v_discount := least(round(v_coupon.value, 2), v_subtotal);
    end if;
  end if;

  -- Shipping from the store settings (admin → إعدادات المتجر)
  select coalesce((value->>'shipping_fee')::numeric, 0), coalesce((value->>'free_shipping_over')::numeric, 0)
    into v_fee, v_free
  from public.site_settings where key = 'store';
  v_after := v_subtotal - v_discount;
  v_shipping := case
    when v_ctype = 'free_shipping' then 0
    when coalesce(v_free, 0) > 0 and v_after >= v_free then 0
    else coalesce(v_fee, 0)
  end;

  insert into public.orders (user_id, status, payment_status, subtotal, discount_total, shipping_total, tax_total, total, shipping_address, coupon_id)
  values (v_user, 'pending', 'pending', v_subtotal, v_discount, v_shipping, 0, round(v_after + v_shipping, 2),
          jsonb_build_object(
            'full_name', trim(p_address->>'full_name'), 'phone', trim(p_address->>'phone'),
            'city', trim(p_address->>'city'), 'address_line1', trim(p_address->>'address_line1'),
            'address_line2', nullif(trim(coalesce(p_address->>'address_line2', '')), ''),
            'notes', nullif(trim(coalesce(p_address->>'notes', '')), '')),
          v_cid)
  returning id, order_number, total into v_order;

  insert into public.order_items (order_id, product_id, product_name, quantity, price, total)
  select v_order.id, (l->>'product_id')::uuid, l->>'name', (l->>'qty')::int, (l->>'price')::numeric,
         round((l->>'price')::numeric * (l->>'qty')::int, 2)
  from jsonb_array_elements(v_lines) l;

  -- Take the stock; back-ordered products never go below zero
  update public.products p
  set stock_quantity = greatest(coalesce(p.stock_quantity, 0) - (l->>'qty')::int, 0),
      stock_status = case
        when p.stock_status = 'on_backorder' then 'on_backorder'
        when coalesce(p.stock_quantity, 0) - (l->>'qty')::int <= 0 then 'out_of_stock'
        else 'in_stock' end,
      updated_at = now()
  from jsonb_array_elements(v_lines) l
  where p.id = (l->>'product_id')::uuid;

  if v_cid is not null then
    update public.coupons set usage_count = coalesce(usage_count, 0) + 1, updated_at = now() where id = v_cid;
  end if;

  return jsonb_build_object('order_id', v_order.id, 'order_number', v_order.order_number, 'total', v_order.total);
end;
$$;

revoke execute on function public.place_order(jsonb, text, jsonb) from public, anon;
grant execute on function public.place_order(jsonb, text, jsonb) to authenticated;
grant execute on function public.check_coupon(text) to anon, authenticated;
