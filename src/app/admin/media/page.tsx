import { getAdminOrRedirect } from '@/lib/admin/auth';
import { date } from '@/lib/admin/format';
import { PageHeader } from '@/components/admin/ui';
import { MediaGrid, type MediaItem } from './MediaGrid';

export const metadata = { title: 'مكتبة الصور' };

const FOLDERS: Record<string, string> = {
  library: 'المكتبة',
  products: 'المنتجات',
  categories: 'التصنيفات',
  brands: 'الماركات',
  offers: 'العروض',
  hero: 'الصفحة الرئيسية',
  blog: 'المدونة',
};

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ folder?: string }> }) {
  const sp = await searchParams;
  const { supabase } = await getAdminOrRedirect();
  const folder = sp.folder && sp.folder in FOLDERS ? sp.folder : '';
  const targets = folder ? [folder] : Object.keys(FOLDERS);

  const lists = await Promise.all(
    targets.map(async (f) => {
      const { data } = await supabase.storage.from('media').list(f, { limit: 200, sortBy: { column: 'created_at', order: 'desc' } });
      return (data ?? [])
        .filter((o) => o.id && o.name !== '.emptyFolderPlaceholder')
        .map<MediaItem>((o) => {
          const path = `${f}/${o.name}`;
          return {
            path,
            url: supabase.storage.from('media').getPublicUrl(path).data.publicUrl,
            folder: FOLDERS[f],
            size: Number((o.metadata as { size?: number } | null)?.size ?? 0),
            created: date(o.created_at),
            createdAt: o.created_at ?? '',
          };
        });
    }),
  );
  const items = lists.flat().sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <PageHeader title="مكتبة الصور" description="كل الصور المرفوعة للمتجر. انسخ رابط أي صورة لاستخدامه في المنتجات أو البانرات." />
      <MediaGrid items={items} folders={FOLDERS} current={folder} />
    </>
  );
}
