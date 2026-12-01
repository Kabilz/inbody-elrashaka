import { getAdminOrRedirect } from '@/lib/admin/auth';
import { LinkButton, PageHeader } from '@/components/admin/ui';
import { HeroSlidesForm, type Slide } from './HeroSlidesForm';

export const metadata = { title: 'الصفحة الرئيسية' };

export default async function HomepageAdmin() {
  const { supabase } = await getAdminOrRedirect();
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'hero_slides').maybeSingle();
  const slides = (Array.isArray(data?.value) ? data!.value : []) as Slide[];

  return (
    <>
      <PageHeader
        title="الصفحة الرئيسية"
        description="الشرائح المتحركة أعلى الصفحة الرئيسية. تتبدل كل ٥ ثوانٍ بالترتيب الظاهر هنا."
        actions={<LinkButton href="/" variant="secondary">عرض الصفحة</LinkButton>}
      />
      <HeroSlidesForm initial={slides} />
    </>
  );
}
