'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createProduct(formData: FormData) {
  const supabase = await createClient();
  
  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const shortDescription = formData.get('short_description') as string;
  const description = formData.get('description') as string;
  const price = parseFloat(formData.get('price') as string);
  const salePrice = formData.get('sale_price') ? parseFloat(formData.get('sale_price') as string) : null;
  const stockQuantity = parseInt(formData.get('stock_quantity') as string || '0');
  const categoryId = formData.get('category_id') as string || null;
  const brandId = formData.get('brand_id') as string || null;
  const isActive = formData.get('is_active') === 'on';
  const featured = formData.get('featured') === 'on';
  const imageUrl = formData.get('image_url') as string;

  const { data: product, error } = await supabase
    .from('products')
    .insert({
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-\u0600-\u06ff]/g, ''),
      short_description: shortDescription,
      description,
      price,
      sale_price: salePrice,
      stock_quantity: stockQuantity,
      category_id: categoryId || null,
      brand_id: brandId || null,
      is_active: isActive,
      featured,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating product:', error);
    throw new Error(error.message);
  }

  // If an image URL was provided, insert it
  if (imageUrl && product) {
    await supabase.from('product_images').insert({
      product_id: product.id,
      url: imageUrl,
      display_order: 0,
    });
  }

  revalidatePath('/admin/products');
  redirect('/admin/products');
}

export async function updateProduct(id: string, formData: FormData) {
  const supabase = await createClient();

  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const shortDescription = formData.get('short_description') as string;
  const description = formData.get('description') as string;
  const price = parseFloat(formData.get('price') as string);
  const salePrice = formData.get('sale_price') ? parseFloat(formData.get('sale_price') as string) : null;
  const stockQuantity = parseInt(formData.get('stock_quantity') as string || '0');
  const categoryId = formData.get('category_id') as string;
  const brandId = formData.get('brand_id') as string;
  const isActive = formData.get('is_active') === 'on';
  const featured = formData.get('featured') === 'on';
  const imageUrl = formData.get('image_url') as string;

  const { error } = await supabase
    .from('products')
    .update({
      name,
      slug,
      short_description: shortDescription,
      description,
      price,
      sale_price: salePrice,
      stock_quantity: stockQuantity,
      category_id: categoryId || null,
      brand_id: brandId || null,
      is_active: isActive,
      featured,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) {
    console.error('Error updating product:', error);
    throw new Error(error.message);
  }

  // If a new image URL was provided, replace existing images
  if (imageUrl) {
    await supabase.from('product_images').delete().eq('product_id', id);
    await supabase.from('product_images').insert({
      product_id: id,
      url: imageUrl,
      display_order: 0,
    });
  }

  revalidatePath('/admin/products');
  revalidatePath(`/product/${id}`);
  redirect('/admin/products');
}

export async function deleteProduct(id: string) {
  const supabase = await createClient();
  
  const { error } = await supabase.from('products').delete().eq('id', id);

  if (error) {
    console.error('Error deleting product:', error);
    throw new Error(error.message);
  }

  revalidatePath('/admin/products');
}
