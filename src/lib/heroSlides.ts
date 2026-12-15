export type HeroSlide = { image: string; title: string; desc: string; link: string };

/** Reads the parallel slide_* arrays sent by the admin home page form. */
export function parseHeroSlides(fd: FormData): { slides: HeroSlide[] } | { error: string } {
  const images = fd.getAll('slide_image').map(String);
  const titles = fd.getAll('slide_title').map(String);
  const descs = fd.getAll('slide_desc').map(String);
  const links = fd.getAll('slide_link').map(String);

  const slides = images.map((image, i) => ({
    image: image.trim(),
    title: (titles[i] ?? '').trim(),
    desc: (descs[i] ?? '').trim(),
    link: (links[i] ?? '').trim() || '/',
  }));

  if (!slides.length) return { error: 'أضف شريحة واحدة على الأقل بصورة' };
  const noImage = slides.findIndex((s) => !s.image);
  if (noImage !== -1) return { error: `الشريحة ${(noImage + 1).toLocaleString('ar-SA')} بدون صورة. أضف صورة أو أزل الشريحة` };
  const badLink = slides.find((s) => !/^(\/|https?:\/\/)/.test(s.link));
  if (badLink) return { error: `رابط الزر "${badLink.link}" يجب أن يبدأ بـ / أو https://` };
  return { slides };
}
