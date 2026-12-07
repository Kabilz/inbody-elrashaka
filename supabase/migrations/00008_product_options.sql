-- Product options (flavour, size…), same shape as src/lib/productOptions.ts:
--   [{ "name": "النكهة", "required": true,
--      "values": [{ "name": "فانيلا", "price": 0, "image": null, "available": true }] }]
alter table public.products
  add column if not exists options jsonb not null default '[]'::jsonb;

alter table public.products drop constraint if exists products_options_is_array;
alter table public.products
  add constraint products_options_is_array check (jsonb_typeof(options) = 'array');

-- What the customer chose, kept on the order line: [{ "name": "النكهة", "value": "فانيلا" }]
alter table public.order_items
  add column if not exists options jsonb not null default '[]'::jsonb;

-- place_order now also checks the chosen options and adds their extra price.
-- Each cart line may carry "options": [{ "name": ..., "value": ... }].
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
  v_chosen jsonb;
  v_c jsonb;
  v_opt jsonb;
  v_val jsonb;
  v_extra numeric;
  v_label text;
  v_price numeric;
  v_taken jsonb;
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

  -- Stock taken per product across lines (two flavours of one product share its stock)
  v_taken := '{}'::jsonb;

  -- Lines: price and stock come from the products table, never from the cart
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 99 then
      raise exception 'كمية غير صحيحة';
    end if;

    select id, name, price, sale_price, stock_quantity, stock_status, is_active, options into v_prod
    from public.products where id = (v_item->>'product_id')::uuid
    for update;

    if not found or not v_prod.is_active then
      raise exception 'أحد المنتجات لم يعد متوفراً، احذفه من السلة';
    end if;

    v_taken := jsonb_set(v_taken, array[v_prod.id::text], to_jsonb(coalesce((v_taken->>v_prod.id::text)::int, 0) + v_qty));
    if v_prod.stock_status <> 'on_backorder' and coalesce(v_prod.stock_quantity, 0) < (v_taken->>v_prod.id::text)::int then
      raise exception 'الكمية المطلوبة من «%» غير متوفرة، المتاح % فقط', v_prod.name, greatest(coalesce(v_prod.stock_quantity, 0), 0);
    end if;

    -- Options: every chosen value must exist and be available; required ones must be chosen
    v_chosen := coalesce(v_item->'options', '[]'::jsonb);
    if jsonb_typeof(v_chosen) <> 'array' then
      raise exception 'خيارات المنتج غير صحيحة';
    end if;
    v_extra := 0;
    v_label := '';
    for v_c in select * from jsonb_array_elements(v_chosen) loop
      select o into v_opt from jsonb_array_elements(v_prod.options) o where o->>'name' = v_c->>'name' limit 1;
      if v_opt is null then
        raise exception 'خيار غير موجود في «%»', v_prod.name;
      end if;
      select v into v_val from jsonb_array_elements(v_opt->'values') v where v->>'name' = v_c->>'value' limit 1;
      if v_val is null or coalesce((v_val->>'available')::boolean, true) = false then
        raise exception '«%» غير متوفر من «%»', v_c->>'value', v_prod.name;
      end if;
      v_extra := v_extra + greatest(coalesce((v_val->>'price')::numeric, 0), 0);
      v_label := v_label || case when v_label = '' then '' else '، ' end || (v_c->>'name') || ': ' || (v_c->>'value');
    end loop;
    for v_opt in select * from jsonb_array_elements(v_prod.options) loop
      if coalesce((v_opt->>'required')::boolean, true)
         and not exists (select 1 from jsonb_array_elements(v_chosen) c where c->>'name' = v_opt->>'name') then
        raise exception 'اختر «%» لـ «%»', v_opt->>'name', v_prod.name;
      end if;
    end loop;

    v_price := coalesce(v_prod.sale_price, v_prod.price) + v_extra;
    v_lines := v_lines || jsonb_build_object(
      'product_id', v_prod.id,
      'name', v_prod.name || case when v_label = '' then '' else ' — ' || v_label end,
      'options', v_chosen, 'qty', v_qty, 'price', v_price,
      'backorder', v_prod.stock_status = 'on_backorder');
    v_subtotal := v_subtotal + v_price * v_qty;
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

  insert into public.order_items (order_id, product_id, product_name, options, quantity, price, total)
  select v_order.id, (l->>'product_id')::uuid, l->>'name', l->'options', (l->>'qty')::int, (l->>'price')::numeric,
         round((l->>'price')::numeric * (l->>'qty')::int, 2)
  from jsonb_array_elements(v_lines) l;

  -- Take the stock once per product; back-ordered products never go below zero
  update public.products p
  set stock_quantity = greatest(coalesce(p.stock_quantity, 0) - t.qty, 0),
      stock_status = case
        when p.stock_status = 'on_backorder' then 'on_backorder'
        when coalesce(p.stock_quantity, 0) - t.qty <= 0 then 'out_of_stock'
        else 'in_stock' end,
      updated_at = now()
  from (select key::uuid as id, value::int as qty from jsonb_each_text(v_taken)) t
  where p.id = t.id;

  if v_cid is not null then
    update public.coupons set usage_count = coalesce(usage_count, 0) + 1, updated_at = now() where id = v_cid;
  end if;

  return jsonb_build_object('order_id', v_order.id, 'order_number', v_order.order_number, 'total', v_order.total);
end;
$$;

revoke execute on function public.place_order(jsonb, text, jsonb) from public, anon;
grant execute on function public.place_order(jsonb, text, jsonb) to authenticated;
