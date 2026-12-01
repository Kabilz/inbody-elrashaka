import { notFound } from 'next/navigation';
import { getAdminOrRedirect } from '@/lib/admin/auth';
import { PageHeader } from '@/components/admin/ui';
import { PostForm } from './PostForm';

export const metadata = { title: 'مقال' };

export default async function PostEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await getAdminOrRedirect();
  const isNew = id === 'new';
  const { data: post } = isNew ? { data: null } : await supabase.from('blog_posts').select('*').eq('id', id).maybeSingle();
  if (!isNew && !post) notFound();

  return (
    <>
      <PageHeader title={isNew ? 'كتابة مقال' : post!.title} back={{ href: '/admin/blog', label: 'المدونة' }} />
      <PostForm post={post} />
    </>
  );
}
