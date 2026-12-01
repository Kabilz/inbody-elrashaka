import { getAdminOrRedirect } from '@/lib/admin/auth';
import { PageHeader } from '@/components/admin/ui';
import { ProfileForms } from './ProfileForms';

export const metadata = { title: 'حسابي' };

export default async function ProfilePage() {
  const { profile, user } = await getAdminOrRedirect();
  return (
    <>
      <PageHeader title="حسابي" description="اسمك كما يظهر في لوحة التحكم، وكلمة المرور." />
      <ProfileForms name={profile.full_name ?? ''} email={profile.email || user.email || ''} />
    </>
  );
}
