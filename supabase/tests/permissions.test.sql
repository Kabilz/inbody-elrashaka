-- Permission tests: what a signed-in customer must NOT be able to do.
-- Always rolls back; success ends with 'ALL PERMISSION TESTS PASSED'.
do $$
declare
  v_user uuid := (select id from public.profiles where email = 'user@user.co');
  v_err text;
  v_rows int;
begin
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

  raise exception 'ALL PERMISSION TESTS PASSED';
end $$;
