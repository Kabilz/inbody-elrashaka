-- Keep the phone and address a customer gives at sign-up where the store can see them.
-- Row rules on profiles are unchanged: customers read their own row, admins read all.

alter table public.profiles
  add column if not exists phone text,
  add column if not exists address text;

-- "+966 0500000000" -> "+966500000000"
create or replace function public.clean_phone(p_phone text)
returns text
language sql
immutable
set search_path = public
as $$
  select nullif(left(regexp_replace(regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g'), '^\+9660+', '+966'), 20), '');
$$;

revoke execute on function public.clean_phone(text) from public, anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url, phone, address)
  values (
    new.id, new.raw_user_meta_data->>'full_name', new.email, new.raw_user_meta_data->>'avatar_url',
    public.clean_phone(new.raw_user_meta_data->>'phone'),
    nullif(left(trim(coalesce(new.raw_user_meta_data->>'address', '')), 300), '')
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Accounts created before this change
update public.profiles p
set phone = public.clean_phone(u.raw_user_meta_data->>'phone')
from auth.users u
where u.id = p.id and p.phone is null and public.clean_phone(u.raw_user_meta_data->>'phone') is not null;
