-- Scheduled posts become visible once their publish time has passed
drop policy if exists "Public can view published blog posts" on public.blog_posts;
create policy "Public can view published blog posts" on public.blog_posts
  for select using (
    status = 'published'
    or (status = 'scheduled' and published_at is not null and published_at <= now())
  );

-- The signup trigger function should not be callable through the API.
-- (is_admin() stays executable: every RLS policy calls it, and it only reports on the caller.)
revoke execute on function public.handle_new_user() from anon, authenticated, public;
