-- Tabby (buy now, pay later) as a fourth way to pay.
-- As with Moyasar, only the server (service role) marks an order as paid, after
-- it has fetched the payment from Tabby. payment_ref holds Tabby's payment id.

alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check
  check (payment_method in ('cod', 'moyasar', 'tamara', 'tabby'));

-- Same function as 00012, with 'tabby' accepted
create or replace function public.place_order(p_items jsonb, p_coupon text, p_address jsonb, p_payment_method text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if p_payment_method is null or p_payment_method not in ('cod', 'moyasar', 'tamara', 'tabby') then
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
