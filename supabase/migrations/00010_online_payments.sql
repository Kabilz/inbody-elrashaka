-- Online payments through Moyasar (cards, mada, Apple Pay).
-- The customer chooses the method at checkout; only the server (service role)
-- marks an order as paid, after it has fetched the payment from Moyasar.

alter table public.orders
  add column if not exists payment_method text not null default 'cod'
    check (payment_method in ('cod', 'moyasar')),
  add column if not exists payment_ref text,
  add column if not exists paid_at timestamp with time zone;

-- One Moyasar payment can settle one order only
create unique index if not exists orders_payment_ref_key on public.orders (payment_ref) where payment_ref is not null;

-- place_order with a payment method. Pricing, stock and coupons stay in the
-- three-argument version; this one only records how the customer will pay.
create or replace function public.place_order(p_items jsonb, p_coupon text, p_address jsonb, p_payment_method text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if p_payment_method is null or p_payment_method not in ('cod', 'moyasar') then
    raise exception 'طريقة دفع غير صحيحة';
  end if;

  v_result := public.place_order(p_items, p_coupon, p_address);

  if p_payment_method <> 'cod' then
    update public.orders set payment_method = p_payment_method, updated_at = now()
    where id = (v_result->>'order_id')::uuid;
  end if;

  return v_result || jsonb_build_object('payment_method', p_payment_method);
end;
$$;

revoke execute on function public.place_order(jsonb, text, jsonb, text) from public, anon;
grant execute on function public.place_order(jsonb, text, jsonb, text) to authenticated;
