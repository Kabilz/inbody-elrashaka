import { getAdminOrRedirect } from '@/lib/admin/auth';
import { PageHeader } from '@/components/admin/ui';
import { SettingsForm, type StoreSettings } from './SettingsForm';

export const metadata = { title: 'إعدادات المتجر' };

export default async function SettingsPage() {
  const { supabase } = await getAdminOrRedirect();
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'store').maybeSingle();
  return (
    <>
      <PageHeader title="إعدادات المتجر" description="بيانات التواصل والسجل التجاري التي تظهر في أسفل كل صفحة، ورسوم الشحن." />
      <SettingsForm settings={(data?.value ?? {}) as Partial<StoreSettings>} />
    </>
  );
}
