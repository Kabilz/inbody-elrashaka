-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text,
  email text not null,
  role text default 'customer' check (role in ('admin', 'customer')),
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Trigger to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.email, new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- CATEGORIES
create table public.categories (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text not null unique,
  description text,
  image text,
  display_order integer default 0,
  is_active boolean default true,
  seo_title text,
  seo_description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- BRANDS
create table public.brands (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text not null unique,
  description text,
  logo text,
  website text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- PRODUCTS
create table public.products (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text not null unique,
  short_description text,
  description text,
  price numeric(10,2) not null,
  sale_price numeric(10,2),
  sku text,
  barcode text,
  stock_quantity integer default 0,
  stock_status text default 'in_stock' check (stock_status in ('in_stock', 'out_of_stock', 'on_backorder')),
  category_id uuid references public.categories(id) on delete set null,
  brand_id uuid references public.brands(id) on delete set null,
  featured boolean default false,
  is_active boolean default true,
  -- Nutrition info
  calories integer,
  protein numeric(10,2),
  carbohydrates numeric(10,2),
  fat numeric(10,2),
  sugar numeric(10,2),
  serving_size text,
  ingredients text,
  usage_instructions text,
  warnings text,
  -- SEO
  seo_title text,
  seo_description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- PRODUCT IMAGES
create table public.product_images (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid references public.products(id) on delete cascade not null,
  url text not null,
  display_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- COUPONS
create table public.coupons (
  id uuid default uuid_generate_v4() primary key,
  code text not null unique,
  type text not null check (type in ('percentage', 'fixed', 'free_shipping')),
  value numeric(10,2) not null,
  minimum_order numeric(10,2),
  usage_limit integer,
  usage_count integer default 0,
  start_date timestamp with time zone,
  end_date timestamp with time zone,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- CUSTOMER ADDRESSES
create table public.customer_addresses (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  full_name text not null,
  phone text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text,
  postal_code text,
  country text not null default 'SA',
  is_default boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ORDERS
create table public.orders (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete set null,
  status text default 'pending' check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_status text default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  subtotal numeric(10,2) not null,
  discount_total numeric(10,2) default 0,
  shipping_total numeric(10,2) default 0,
  tax_total numeric(10,2) default 0,
  total numeric(10,2) not null,
  shipping_address jsonb,
  billing_address jsonb,
  coupon_id uuid references public.coupons(id) on delete set null,
  internal_notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ORDER ITEMS
create table public.order_items (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null,
  price numeric(10,2) not null,
  total numeric(10,2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- REVIEWS
create table public.reviews (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid references public.products(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  title text,
  comment text,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- OFFERS
create table public.offers (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  banner_image text,
  discount_percentage numeric(5,2),
  start_date timestamp with time zone,
  end_date timestamp with time zone,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- HOMEPAGE SECTIONS
create table public.homepage_sections (
  id uuid default uuid_generate_v4() primary key,
  type text not null,
  title text,
  description text,
  display_order integer default 0,
  is_active boolean default true,
  settings jsonb, -- e.g., product IDs, category IDs, banner links
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- BLOG POSTS
create table public.blog_posts (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  slug text not null unique,
  excerpt text,
  content text,
  cover_image text,
  status text default 'draft' check (status in ('draft', 'published', 'scheduled')),
  published_at timestamp with time zone,
  seo_title text,
  seo_description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- SITE SETTINGS
create table public.site_settings (
  id uuid default uuid_generate_v4() primary key,
  key text not null unique,
  value jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS POLICIES (Example basic policies)
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.coupons enable row level security;
alter table public.customer_addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.offers enable row level security;
alter table public.homepage_sections enable row level security;
alter table public.blog_posts enable row level security;
alter table public.site_settings enable row level security;

-- Admin can do everything. Use a helper function for admin check
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
end;
$$ language plpgsql security definer;

-- Public can read active categories
create policy "Public can view active categories" on public.categories for select using (is_active = true);
create policy "Admin can manage categories" on public.categories using (public.is_admin());

-- Public can read active brands
create policy "Public can view active brands" on public.brands for select using (is_active = true);
create policy "Admin can manage brands" on public.brands using (public.is_admin());

-- Public can read active products
create policy "Public can view active products" on public.products for select using (is_active = true);
create policy "Admin can manage products" on public.products using (public.is_admin());

-- Public can read product images
create policy "Public can view product images" on public.product_images for select using (true);
create policy "Admin can manage product images" on public.product_images using (public.is_admin());

-- Profiles
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Admin can view all profiles" on public.profiles for select using (public.is_admin());

-- Set up storage buckets if not exists
-- insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict do nothing;

-- Run this manually AFTER creating the admin account in Supabase Auth:
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'admin22@rashaka.com';
