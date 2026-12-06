import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { INSTITUTIONAL_RESPONSIVE_MAP } from '../../assets/institutionalImages';
import { isDemoMode } from '../../lib/supabase';
import { sanitizeUrl } from '../../utils/sanitizeUrl';

interface SafeImageProps {
  src?: string;
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
  alt: string;
  className?: string;
  priority?: boolean;
  fallbackLabel?: string;
}

/**
 * Resilient institutional image component:
 * - Sanitizes URL on render (allows https:// and single-slash relative assets; blocks javascript:)
 * - Automatically attaches responsive WebP srcSet, sizes, and intrinsic width/height for built-in assets
 * - Lazy-loaded by default (eager + fetchPriority="high" for above-the-fold hero via priority=true)
 * - Graceful architectural fallback container if src is empty, rejected, or fails to load
 */
export function SafeImage({
  src,
  srcSet,
  sizes,
  width,
  height,
  alt,
  className = 'w-full h-full object-cover',
  priority = false,
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeUrl(src, { allowDataImage: isDemoMode });

  if (!safeSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[var(--color-primary)]/95 text-[#F8F6F1]/80 p-6 text-center ${className}`}
      >
        <BookOpen className="w-7 h-7 text-[var(--color-accent)] mb-2" strokeWidth={1.5} />
        <span className="font-serif text-sm tracking-wide max-w-[20ch]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  const responsive = INSTITUTIONAL_RESPONSIVE_MAP[safeSrc];
  const resolvedSrcSet = srcSet ?? responsive?.srcSet;
  const resolvedSizes =
    sizes ??
    (resolvedSrcSet
      ? priority
        ? '100vw'
        : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 900px'
      : undefined);
  const resolvedWidth = width ?? responsive?.width;
  const resolvedHeight = height ?? responsive?.height;

  return (
    <img
      src={safeSrc}
      srcSet={resolvedSrcSet}
      sizes={resolvedSizes}
      width={resolvedWidth}
      height={resolvedHeight}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
