import { getAdminOrRedirect } from '@/lib/admin/auth';
import { LinkButton, PageHeader } from '@/components/admin/ui';
import { resolveHomeBanners } from '@/lib/homeBanners';
import { HeroSlidesForm, type Slide } from './HeroSlidesForm';
import { HomeBannersForm } from './HomeBannersForm';

export const metadata = { title: 'الصفحة الرئيسية' };

export default async function HomepageAdmin() {
  const { supabase } = await getAdminOrRedirect();
  const { data } = await supabase.from('site_settings').select('key, value').in('key', ['hero_slides', 'home_banners']);
  const byKey = new Map((data ?? []).map((r) => [r.key as string, r.value as unknown]));
  const hero = byKey.get('hero_slides');
  const slides = (Array.isArray(hero) ? hero : []) as Slide[];
  const banners = resolveHomeBanners(byKey.get('home_banners'));

  return (
    <>
      <PageHeader
        title="الصفحة الرئيسية"
        description="الشرائح المتحركة أعلى الصفحة الرئيسية. تتبدل كل ٥ ثوانٍ بالترتيب الظاهر هنا."
        actions={<LinkButton href="/" variant="secondary">عرض الصفحة</LinkButton>}
      />
      <HeroSlidesForm initial={slides} />

      <div className="mb-4 mt-12 max-w-4xl">
        <h2 className="text-xl font-semibold text-a-ink">البانرات</h2>
        <p className="mt-1 max-w-[62ch] text-[0.95rem] text-a-mute">الصور العريضة بين أقسام المنتجات. غيّر الصورة أو الصفحة التي تفتح عند الضغط.</p>
      </div>
      <HomeBannersForm initial={banners} />
    </>
  );
}
