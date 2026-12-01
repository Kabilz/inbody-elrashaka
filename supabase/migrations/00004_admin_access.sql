-- Admin can manage every store table that had no admin policy
do $$
declare t text;
begin
  foreach t in array array['coupons','orders','order_items','reviews','offers','homepage_sections','site_settings','customer_addresses'] loop
    execute format(
      'create policy "Admin can manage %1$s" on public.%1$I using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

create policy "Admin can update profiles" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- Storefront reads
create policy "Public can view active offers" on public.offers for select using (is_active = true);
create policy "Public can view active homepage sections" on public.homepage_sections for select using (is_active = true);
create policy "Public can view site settings" on public.site_settings for select using (true);
create policy "Public can view approved reviews" on public.reviews for select using (status = 'approved');

-- Customers: own orders, addresses and reviews
create policy "Users can view own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Users can create own orders" on public.orders for insert with check (auth.uid() = user_id);
create policy "Users can view own order items" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "Users can add items to own orders" on public.order_items for insert
  with check (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "Users can manage own addresses" on public.customer_addresses
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can write reviews" on public.reviews for insert with check (auth.uid() = user_id);

-- Human-readable order numbers
alter table public.orders add column order_number bigint generated always as identity (start with 1001) unique;

-- Helpful indexes for admin lists
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_brand_idx on public.products (brand_id);
create index if not exists product_images_product_idx on public.product_images (product_id);
create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists reviews_product_idx on public.reviews (product_id);

-- Media bucket for product images, logos, banners and blog covers
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/png','image/jpeg','image/webp','image/gif','image/svg+xml'])
on conflict (id) do nothing;

create policy "Public can read media" on storage.objects for select using (bucket_id = 'media');
create policy "Admin can upload media" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "Admin can update media" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "Admin can delete media" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- Default store settings (edited from /admin/settings)
insert into public.site_settings (key, value) values
  ('store', jsonb_build_object(
    'name', 'روح الرشاقة',
    'description', 'مركز علاج السمنة والنحافة الشديدة. يضم خبراء تغذية متخصصين ومنتجات عالمية تساعدك في الوصول إلى وزنك المثالي.',
    'phone', '0591640335',
    'whatsapp', '966591640335',
    'email', '',
    'instagram', '', 'snapchat', '', 'facebook', '',
    'commercial_register', '0192992929292',
    'vat_number', '11111111111111111',
    'shipping_fee', 25,
    'free_shipping_over', 300
  )),
  ('hero_slides', '[{"image":"/Hero-image.png","title":"عيادة التغذية","desc":"تواصل معنا: 0591640335","link":"/"}]'::jsonb)
on conflict (key) do nothing;
