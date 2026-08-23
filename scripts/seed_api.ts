import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { ALL_PRODUCTS, PRODUCTS_NEW, PRODUCTS_SUMMER, PRODUCTS_SUBSCRIPTIONS, PRODUCTS_DETOX, PRODUCTS_SNACKS } from '../src/data/products';

// Load .env.local
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function seed() {
    console.log('Logging in as admin...');
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: 'admin22@rashaka.com',
        password: '123456'
    });

    if (authError) {
        console.error('Login failed:', authError.message);
        return;
    }

    console.log('Logged in successfully. Seeding data...');

    // Clear existing
    await supabase.from('product_images').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    const categories = [
        { name: 'وصل حديثاً', slug: 'new-arrivals' },
        { name: 'عروض الصيف', slug: 'summer-offers' },
        { name: 'اشتراكات', slug: 'subscriptions' },
        { name: 'ديتوكس وطرد سوائل', slug: 'detox' },
        { name: 'سناكس', slug: 'snacks' },
    ];

    const { data: catData, error: catError } = await supabase.from('categories').insert(categories).select();
    if (catError) {
        console.error('Error inserting categories:', catError);
        return;
    }

    console.log('Categories inserted.');

    const addProducts = async (products: any[], categorySlug: string) => {
        const category = catData.find(c => c.slug === categorySlug);
        if (!category) return;

        for (const p of products) {
            const { data: prodData, error: prodError } = await supabase.from('products').insert({
                name: p.title,
                slug: p.title.replace(/\s+/g, '-').toLowerCase() + '-' + p.id,
                price: p.oldPrice || p.currentPrice,
                sale_price: p.oldPrice ? p.currentPrice : null,
                stock_quantity: 100,
                category_id: category.id,
                is_active: true
            }).select().single();

            if (prodError) {
                console.error('Error inserting product:', p.title, prodError);
                continue;
            }

            await supabase.from('product_images').insert({
                product_id: prodData.id,
                url: p.image,
                display_order: 0
            });
        }
    };

    await addProducts(PRODUCTS_NEW, 'new-arrivals');
    await addProducts(PRODUCTS_SUMMER, 'summer-offers');
    await addProducts(PRODUCTS_SUBSCRIPTIONS, 'subscriptions');
    await addProducts(PRODUCTS_DETOX, 'detox');
    await addProducts(PRODUCTS_SNACKS, 'snacks');

    console.log('Seeding complete!');
}

seed();
