
-- Clear existing tables
DELETE FROM public.products;
DELETE FROM public.categories;

-- Insert Categories
INSERT INTO public.categories (name, slug) VALUES ('وصل حديثاً', 'new-arrivals');
INSERT INTO public.categories (name, slug) VALUES ('عروض الصيف', 'summer-offers');
INSERT INTO public.categories (name, slug) VALUES ('اشتراكات', 'subscriptions');
INSERT INTO public.categories (name, slug) VALUES ('ديتوكس وطرد سوائل', 'detox');
INSERT INTO public.categories (name, slug) VALUES ('سناكس', 'snacks');

-- Insert Products

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'بروتين واي عضوي طبيعي', 
    'بروتين-واي-عضوي-طبيعي-1',
    249,
    189,
    100,
    (SELECT id FROM public.categories WHERE slug = 'new-arrivals' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'بروتين-واي-عضوي-طبيعي-1' LIMIT 1),
    '/mockup_protein.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'كولاجين مارين مع فيتامين C', 
    'كولاجين-مارين-مع-فيتامين-c-2',
    229,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'new-arrivals' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'كولاجين-مارين-مع-فيتامين-c-2' LIMIT 1),
    '/mockup_collagen.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'قهوة خضراء مع الكراتين', 
    'قهوة-خضراء-مع-الكراتين-3',
    199,
    149,
    100,
    (SELECT id FROM public.categories WHERE slug = 'summer-offers' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'قهوة-خضراء-مع-الكراتين-3' LIMIT 1),
    '/mockup_green_coffee.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'فيتامين D3 + K2', 
    'فيتامين-d3-+-k2-4',
    139,
    99,
    100,
    (SELECT id FROM public.categories WHERE slug = 'summer-offers' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'فيتامين-d3-+-k2-4' LIMIT 1),
    '/mockup_vitamin_d.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'شاي أخضر للتخسيس', 
    'شاي-أخضر-للتخسيس-5',
    99,
    69,
    100,
    (SELECT id FROM public.categories WHERE slug = 'summer-offers' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'شاي-أخضر-للتخسيس-5' LIMIT 1),
    '/mockup_supplements.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'مكمل أوميغا 3 الطبيعي', 
    'مكمل-أوميغا-3-الطبيعي-6',
    149,
    119,
    100,
    (SELECT id FROM public.categories WHERE slug = 'summer-offers' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'مكمل-أوميغا-3-الطبيعي-6' LIMIT 1),
    '/mockup_collagen.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'حبوب حرق الدهون النباتية', 
    'حبوب-حرق-الدهون-النباتية-7',
    179,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'summer-offers' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'حبوب-حرق-الدهون-النباتية-7' LIMIT 1),
    '/mockup_green_coffee.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'برنامج التخسيس 30 يوم', 
    'برنامج-التخسيس-30-يوم-8',
    469,
    399,
    100,
    (SELECT id FROM public.categories WHERE slug = 'summer-offers' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'برنامج-التخسيس-30-يوم-8' LIMIT 1),
    '/mockup_protein.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'كبسولات الشاي الأخضر', 
    'كبسولات-الشاي-الأخضر-30',
    119,
    89,
    100,
    (SELECT id FROM public.categories WHERE slug = 'summer-offers' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'كبسولات-الشاي-الأخضر-30' LIMIT 1),
    '/mockup_vitamin_d.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'مكمل المغنيسيوم', 
    'مكمل-المغنيسيوم-31',
    79,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'summer-offers' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'مكمل-المغنيسيوم-31' LIMIT 1),
    '/mockup_supplements.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'اشتراك شهري - برنامج التخسيس', 
    'اشتراك-شهري---برنامج-التخسيس-9',
    399,
    299,
    100,
    (SELECT id FROM public.categories WHERE slug = 'subscriptions' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'اشتراك-شهري---برنامج-التخسيس-9' LIMIT 1),
    '/mockup_protein.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'اشتراك 3 أشهر - برنامج بناء العضلات', 
    'اشتراك-3-أشهر---برنامج-بناء-العضلات-10',
    899,
    699,
    100,
    (SELECT id FROM public.categories WHERE slug = 'subscriptions' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'اشتراك-3-أشهر---برنامج-بناء-العضلات-10' LIMIT 1),
    '/mockup_supplements.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'كبسولات طرد السوائل', 
    'كبسولات-طرد-السوائل-11',
    119,
    89,
    100,
    (SELECT id FROM public.categories WHERE slug = 'detox' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'كبسولات-طرد-السوائل-11' LIMIT 1),
    '/mockup_supplements.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'شاي التنحيف الأخضر', 
    'شاي-التنحيف-الأخضر-12',
    59,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'detox' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'شاي-التنحيف-الأخضر-12' LIMIT 1),
    '/mockup_green_coffee.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'مكمل تصريف السوائل', 
    'مكمل-تصريف-السوائل-13',
    139,
    109,
    100,
    (SELECT id FROM public.categories WHERE slug = 'detox' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'مكمل-تصريف-السوائل-13' LIMIT 1),
    '/mockup_vitamin_d.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'أعشاب طبيعية للتخلص من الأملاح', 
    'أعشاب-طبيعية-للتخلص-من-الأملاح-14',
    79,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'detox' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'أعشاب-طبيعية-للتخلص-من-الأملاح-14' LIMIT 1),
    '/mockup_collagen.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'كبسولات الهندباء', 
    'كبسولات-الهندباء-15',
    129,
    99,
    100,
    (SELECT id FROM public.categories WHERE slug = 'detox' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'كبسولات-الهندباء-15' LIMIT 1),
    '/mockup_protein.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'مشروب الديتوكس', 
    'مشروب-الديتوكس-16',
    69,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'detox' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'مشروب-الديتوكس-16' LIMIT 1),
    '/mockup_supplements.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'شاي البابونج للتصريف', 
    'شاي-البابونج-للتصريف-17',
    69,
    49,
    100,
    (SELECT id FROM public.categories WHERE slug = 'detox' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'شاي-البابونج-للتصريف-17' LIMIT 1),
    '/mockup_green_coffee.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'حبوب البوتاسيوم الطبيعي', 
    'حبوب-البوتاسيوم-الطبيعي-18',
    89,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'detox' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'حبوب-البوتاسيوم-الطبيعي-18' LIMIT 1),
    '/mockup_vitamin_d.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'مكمل الكركم والزنجبيل', 
    'مكمل-الكركم-والزنجبيل-19',
    149,
    119,
    100,
    (SELECT id FROM public.categories WHERE slug = 'detox' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'مكمل-الكركم-والزنجبيل-19' LIMIT 1),
    '/mockup_collagen.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'بروتين بار شوكولاتة', 
    'بروتين-بار-شوكولاتة-20',
    15,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'snacks' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'بروتين-بار-شوكولاتة-20' LIMIT 1),
    '/mockup_protein.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'بروتين بار كراميل', 
    'بروتين-بار-كراميل-21',
    15,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'snacks' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'بروتين-بار-كراميل-21' LIMIT 1),
    '/mockup_collagen.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'رقائق بروتين مقرمشة', 
    'رقائق-بروتين-مقرمشة-22',
    35,
    25,
    100,
    (SELECT id FROM public.categories WHERE slug = 'snacks' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'رقائق-بروتين-مقرمشة-22' LIMIT 1),
    '/mockup_green_coffee.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'كوكيز بروتين', 
    'كوكيز-بروتين-23',
    19,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'snacks' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'كوكيز-بروتين-23' LIMIT 1),
    '/mockup_vitamin_d.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'شوكولاتة داكنة صحية', 
    'شوكولاتة-داكنة-صحية-24',
    29,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'snacks' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'شوكولاتة-داكنة-صحية-24' LIMIT 1),
    '/mockup_supplements.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'مكسرات مشكلة بالبروتين', 
    'مكسرات-مشكلة-بالبروتين-25',
    49,
    39,
    100,
    (SELECT id FROM public.categories WHERE slug = 'snacks' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'مكسرات-مشكلة-بالبروتين-25' LIMIT 1),
    '/mockup_protein.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'ألواح الجرانولا', 
    'ألواح-الجرانولا-26',
    22,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'snacks' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'ألواح-الجرانولا-26' LIMIT 1),
    '/mockup_collagen.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'بسكويت الشوفان', 
    'بسكويت-الشوفان-27',
    18,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'snacks' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'بسكويت-الشوفان-27' LIMIT 1),
    '/mockup_green_coffee.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'كيك بروتين بدون سكر', 
    'كيك-بروتين-بدون-سكر-28',
    45,
    35,
    100,
    (SELECT id FROM public.categories WHERE slug = 'snacks' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'كيك-بروتين-بدون-سكر-28' LIMIT 1),
    '/mockup_vitamin_d.png',
    0
);

INSERT INTO public.products (
    name, slug, price, sale_price, stock_quantity, category_id, is_active
) VALUES (
    'زبدة الفول السوداني', 
    'زبدة-الفول-السوداني-29',
    45,
    NULL,
    100,
    (SELECT id FROM public.categories WHERE slug = 'snacks' LIMIT 1),
    true
);

INSERT INTO public.product_images (product_id, url, display_order)
VALUES (
    (SELECT id FROM public.products WHERE slug = 'زبدة-الفول-السوداني-29' LIMIT 1),
    '/mockup_supplements.png',
    0
);
