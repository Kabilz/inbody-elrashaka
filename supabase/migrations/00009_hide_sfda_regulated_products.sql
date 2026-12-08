-- Hide products that need an SFDA licence (supplements, vitamins, collagen,
-- herbal/slimming teas & coffees, fat burners, appetite suppressants, melatonin,
-- detox) until the licence is in place, so the store can pass the Moyasar review.
--
-- Nothing is deleted: rows stay with is_active = false and can be switched back
-- on from the admin (or with the UNDO block at the bottom) once licensed.
--
-- Kept on purpose: slimming garments, sports tools & shakers, protein snack bars
-- (packaged food registered by the importer), and the subscription / course
-- packages (services).
--
-- Run the PREVIEW query first in the Supabase SQL editor and check the list.

-- ── PREVIEW: what will be hidden ────────────────────────────────────────────
-- with regulated_categories(slug) as (values
--   ('detox'),
--   ('منتجات-حرق-الدهون'),
--   ('مكملات-غذائيه'),
--   ('صحه-المرأه'),
--   ('منتجات-تقليل-الشهيه'),
--   ('منتجات-صحه-القولون-و-الجهاز-الهضمي')
-- )
-- select c.slug as category, p.name
-- from public.products p
-- left join public.categories c on c.id = p.category_id
-- where p.is_active and (
--   c.slug in (select slug from regulated_categories)
--   or (
--     coalesce(c.slug, '') <> 'snacks'
--     and p.name !~ '^\s*\(?\s*(باقة|رحلة)'
--     and p.name ~* '(كبسول|حبوب|أقراص|قرص|مكمل|فيتامين|زنك|كولاجين|collagen|أوميغا|اوميغا|مغنيسيوم|كارنتين|كارنيتين|carnitine|ميلاتونين|مورينجا|جانودرما|ganoderma|كوفي|قهوة|قهوه|coffee|شاي|تي\s*\(|تي$|\stea|ريلاكسون|كلينر|اناناس|أناناس|خل التفاح|جولدن مكس|golden mix|بروتين واي|واي ايزوليت|whey|bcaa|eaa|كرياتين|creatine|c4|ديتوكس|طرد|أملاح|املاح|حارق|حرق|التكميم)'
--   )
-- )
-- order by 1, 2;

begin;

-- 1. Whole categories that are supplements / health claims.
update public.products p
set is_active = false, updated_at = now()
from public.categories c
where c.id = p.category_id
  and p.is_active
  and c.slug in (
    'detox',
    'منتجات-حرق-الدهون',
    'مكملات-غذائيه',
    'صحه-المرأه',
    'منتجات-تقليل-الشهيه',
    'منتجات-صحه-القولون-و-الجهاز-الهضمي'
  );

-- 2. Regulated items sitting in mixed categories (offers, new arrivals, slimming
--    courses, misc, slimming products). Packages named "باقة…/رحلة…" and the
--    snacks category are left alone.
update public.products p
set is_active = false, updated_at = now()
where p.is_active
  and p.name !~ '^\s*\(?\s*(باقة|رحلة)'
  and p.name ~* '(كبسول|حبوب|أقراص|قرص|مكمل|فيتامين|زنك|كولاجين|collagen|أوميغا|اوميغا|مغنيسيوم|كارنتين|كارنيتين|carnitine|ميلاتونين|مورينجا|جانودرما|ganoderma|كوفي|قهوة|قهوه|coffee|شاي|تي\s*\(|تي$|\stea|ريلاكسون|كلينر|اناناس|أناناس|خل التفاح|جولدن مكس|golden mix|بروتين واي|واي ايزوليت|whey|bcaa|eaa|كرياتين|creatine|c4|ديتوكس|طرد|أملاح|املاح|حارق|حرق|التكميم)'
  and not exists (
    select 1 from public.categories c
    where c.id = p.category_id and c.slug = 'snacks'
  );

-- 3. Hide the now-empty categories so they drop out of the menu and sitemap.
update public.categories set is_active = false, updated_at = now()
where slug in (
  'detox',
  'منتجات-حرق-الدهون',
  'مكملات-غذائيه',
  'صحه-المرأه',
  'منتجات-تقليل-الشهيه',
  'منتجات-صحه-القولون-و-الجهاز-الهضمي'
);

commit;

-- ── UNDO (once the SFDA licence is issued) ──────────────────────────────────
-- Re-activate the categories, then the products from the admin (one by one),
-- or in bulk with the same conditions as above and is_active = true.
