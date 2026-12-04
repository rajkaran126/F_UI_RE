import { useState } from 'react';

/** Resolve public asset paths against the deploy base (supports relative builds). */
const withBase = (p) => (p?.startsWith('/') ? import.meta.env.BASE_URL + p.slice(1) : p);

/**
 * <picture> for an extension-less asset path. Tries `photo` (a real photograph,
 * WebP only, rendered with object-fit: cover) first, then `src` (WebP + PNG/JPG
 * fallback), then a quiet neutral panel.
 */
export default function ProductImage({
  src: rawSrc,
  photo: rawPhoto,
  alt,
  fallbackExt = 'png',
  className = '',
  imgClassName = '',
  priority = false,
  sizes,
  ...rest
}) {
  const sources = [rawPhoto && { path: withBase(rawPhoto), ext: 'webp', photo: true }, rawSrc && { path: withBase(rawSrc), ext: fallbackExt, photo: false }].filter(Boolean);
  const [stage, setStage] = useState(0);
  const current = sources[stage];

  if (!current) {
    return (
      <div role="img" aria-label={alt} className={`grid place-items-center bg-graphite/40 text-xs uppercase tracking-[0.2em] text-white/40 ${className}`}>
        Image unavailable
      </div>
    );
  }
  return (
    <picture className={className} data-photo={current.photo || undefined}>
      {current.ext !== 'webp' && <source srcSet={`${current.path}.webp`} type="image/webp" />}
      <img
        key={current.path}
        src={`${current.path}.${current.ext}`}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
        sizes={sizes}
        onError={() => setStage((s) => s + 1)}
        className={`${imgClassName} ${current.photo ? 'is-photo' : ''}`}
        {...rest}
      />
    </picture>
  );
}
