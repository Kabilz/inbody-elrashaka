import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';

/** For pages and layouts: send non-admins away. */
export async function getAdminOrRedirect() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?next=/admin');

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') redirect('/');
  return { supabase, user, profile };
}

/** For server actions: every mutation re-checks the caller is an admin. */
export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('يجب تسجيل الدخول أولاً');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') throw new Error('هذه العملية متاحة للمدير فقط');
  return { supabase, user };
}
