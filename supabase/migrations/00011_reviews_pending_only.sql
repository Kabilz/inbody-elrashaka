-- Customers may only add reviews that wait for approval.
-- (The original "Users can write reviews" policy let a customer send
-- status = 'approved' straight to the API and publish without an admin.)
drop policy if exists "Users can write reviews" on public.reviews;
create policy "Users can write reviews" on public.reviews
  for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending');
