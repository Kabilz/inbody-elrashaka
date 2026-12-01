import Image, { type ImageProps } from 'next/image';

/** Hosts listed in next.config.ts images.remotePatterns. */
const OPTIMIZABLE = [/\.supabase\.co$/, /^cdn\.salla\.sa$/, /^cdn\.salla\.network$/];

function canOptimize(src: string) {
  if (src.startsWith('/')) return true;
  try {
    const host = new URL(src).hostname;
    return OPTIMIZABLE.some((re) => re.test(host));
  } catch {
    return false;
  }
}

/**
 * next/image for our own and known CDN images (resized, WebP/AVIF, lazy),
 * plain <img> for any other link an admin may have pasted.
 */
export default function SmartImage(props: ImageProps & { src: string }) {
  const { src, alt, fill, sizes, priority, style, className, width, height } = props;
  if (src && canOptimize(src)) return <Image {...props} />;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      width={fill ? undefined : (width as number | undefined)}
      height={fill ? undefined : (height as number | undefined)}
      sizes={sizes}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      style={fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', ...style } : style}
    />
  );
}
