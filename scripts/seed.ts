import { ALL_PRODUCTS, PRODUCTS_NEW, PRODUCTS_SUMMER, PRODUCTS_SUBSCRIPTIONS, PRODUCTS_DETOX, PRODUCTS_SNACKS } from '../src/data/products';
import fs from 'fs';

// Helper to escape SQL strings
const escapeSql = (str: string | undefined | null) => {
    if (str == null) return 'NULL';
    return `'${str.replace(/'/g, "''")}'`;
};

let sql = '';

const categories = [
    { name: 'وصل حديثاً', slug: 'new-arrivals' },
    { name: 'عروض الصيف', slug: 'summer-offers' },
    { name: 'اشتراكات', slug: 'subscriptions' },
    { name: 'ديتوكس وطرد سوائل', slug: 'detox' },
    { name: 'سناكس', slug: 'snacks' },
];

sql += `
-- Clear existing tables
DELETE FROM public.products;
DELETE FROM public.categories;

-- Insert Categories
`;

categories.forEach(c => {
    sql += `INSERT INTO public.categories (name, slug) VALUES (${escapeSql(c.name)}, ${escapeSql(c.slug)});\n`;
});

sql += '\n-- Insert Products\n';

const addProducts = (products: any[], categorySlug: string) => {
    products.forEach(p => {
        sql += `
INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    ${escapeSql(p.title)}, 
    ${escapeSql(p.title.replace(/\s+/g, '-').toLowerCase() + '-' + p.id)},
    ${p.oldPrice || p.currentPrice},
    ${p.oldPrice ? p.currentPrice : 'NULL'},
    100,
    (SELECT id FROM public.categories WHERE slug = ${escapeSql(categorySlug)} LIMIT 1),
    true
);
`;
        
        // Product image - in another query to get the product ID
        sql += `
INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = ${escapeSql(p.title.replace(/\s+/g, '-').toLowerCase() + '-' + p.id)} LIMIT 1),
    ${escapeSql(p.image)},
    0
);
`;
    });
};

addProducts(PRODUCTS_NEW, 'new-arrivals');
addProducts(PRODUCTS_SUMMER, 'summer-offers');
addProducts(PRODUCTS_SUBSCRIPTIONS, 'subscriptions');
addProducts(PRODUCTS_DETOX, 'detox');
addProducts(PRODUCTS_SNACKS, 'snacks');

fs.writeFileSync('./scripts/seed.sql', sql);
console.log('Seed SQL generated at scripts/seed.sql');
