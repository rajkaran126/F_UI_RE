import { useState } from 'react';

/**
 * <picture> with WebP + PNG/JPG fallback. `src` is a path without extension.
 * Falls back to a quiet neutral panel when the asset is missing.
 */
export default function ProductImage({ src, alt, fallbackExt = 'png', className = '', imgClassName = '', priority = false, sizes, ...rest }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div role="img" aria-label={alt} className={`grid place-items-center bg-graphite/40 text-xs uppercase tracking-[0.2em] text-white/40 ${className}`}>
        Image unavailable
      </div>
    );
  }
  return (
    <picture className={className}>
      <source srcSet={`${src}.webp`} type="image/webp" />
      <img
        src={`${src}.${fallbackExt}`}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
        sizes={sizes}
        onError={() => setFailed(true)}
        className={imgClassName}
        {...rest}
      />
    </picture>
  );
}
