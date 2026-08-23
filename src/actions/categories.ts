'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createCategory(formData: FormData) {
  const supabase = await createClient();

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const image = formData.get('image') as string;
  const isActive = formData.get('is_active') === 'on';
  const displayOrder = parseInt(formData.get('display_order') as string || '0');
  const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-\u0600-\u06ff]/g, '') + '-' + Date.now();

  const { error } = await supabase.from('categories').insert({
    name,
    slug,
    description,
    image,
    is_active: isActive,
    display_order: displayOrder,
  });

  if (error) {
    console.error('Error creating category:', error);
    throw new Error(error.message);
  }

  revalidatePath('/admin/categories');
  redirect('/admin/categories');
}

export async function updateCategory(id: string, formData: FormData) {
  const supabase = await createClient();

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const image = formData.get('image') as string;
  const isActive = formData.get('is_active') === 'on';
  const displayOrder = parseInt(formData.get('display_order') as string || '0');

  const { error } = await supabase
    .from('categories')
    .update({
      name,
      description,
      image,
      is_active: isActive,
      display_order: displayOrder,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) {
    console.error('Error updating category:', error);
    throw new Error(error.message);
  }

  revalidatePath('/admin/categories');
  redirect('/admin/categories');
}

export async function deleteCategory(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from('categories').delete().eq('id', id);

  if (error) {
    console.error('Error deleting category:', error);
    throw new Error(error.message);
  }

  revalidatePath('/admin/categories');
}
