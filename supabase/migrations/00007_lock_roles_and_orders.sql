-- 1. Customers may edit their own profile, but never their role.
--    (The original "Users can update own profile" policy allowed role = 'admin'.)
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'لا يمكن تغيير صلاحية الحساب';
  end if;
  if new.id is distinct from old.id or new.email is distinct from old.email then
    if not public.is_admin() then
      raise exception 'لا يمكن تغيير هذه البيانات';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

revoke execute on function public.protect_profile_role() from public, anon, authenticated;

-- 2. Orders are created only through public.place_order(), which prices them
--    from the database. Customers keep read access to their own orders.
drop policy if exists "Users can create own orders" on public.orders;
drop policy if exists "Users can add items to own orders" on public.order_items;
