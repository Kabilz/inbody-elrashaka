-- Public storefront can read published blog posts (used by /blog and /blog/[slug])
create policy "Public can view published blog posts" on public.blog_posts
  for select using (status = 'published');
create policy "Admin can manage blog posts" on public.blog_posts
  using (public.is_admin());

-- Pin search_path on security definer functions
alter function public.handle_new_user() set search_path = public;
alter function public.is_admin() set search_path = public;
