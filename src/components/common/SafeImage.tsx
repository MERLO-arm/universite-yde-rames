import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { isDemoMode } from '../../lib/supabase';
import { sanitizeUrl } from '../../utils/sanitizeUrl';

const STORAGE_MEDIA_META: Record<
  string,
  { width: number; height: number; responsiveWidths: number[] }
> = {
  'campus-hero-yaounde.webp': { width: 1376, height: 768, responsiveWidths: [640, 768, 1024] },
  'academic-library-hall.webp': { width: 1024, height: 764, responsiveWidths: [640, 768] },
  'science-research-lab.webp': { width: 1024, height: 764, responsiveWidths: [640, 768] },
  'graduation-commencement.webp': { width: 1024, height: 764, responsiveWidths: [640, 768] },
  'rector-portrait.webp': { width: 896, height: 1200, responsiveWidths: [640, 768] },
  'campus-student-life.webp': { width: 1024, height: 572, responsiveWidths: [640, 768] },
};

function getStorageMediaInfo(url: string): {
  width: number;
  height: number;
  srcSet?: string;
} | undefined {
  for (const [filename, meta] of Object.entries(STORAGE_MEDIA_META)) {
    const marker = `/campus-media/institutional/${filename}`;
    const idx = url.indexOf(marker);
    if (idx !== -1 && idx + marker.length === url.length) {
      const stem = url.slice(0, -'.webp'.length);
      const srcSet = [
        ...meta.responsiveWidths.map((w) => `${stem}-${w}.webp ${w}w`),
        `${url} ${meta.width}w`,
      ].join(', ');
      return { width: meta.width, height: meta.height, srcSet };
    }
  }
  return undefined;
}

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

  useEffect(() => {
    setFailed(false);
  }, [safeSrc]);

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

  const storageMedia = getStorageMediaInfo(safeSrc);
  const resolvedSrcSet = srcSet ?? storageMedia?.srcSet;
  const resolvedSizes =
    sizes ??
    (resolvedSrcSet
      ? priority
        ? '100vw'
        : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 760px'
      : undefined);
  const resolvedWidth = width ?? storageMedia?.width;
  const resolvedHeight = height ?? storageMedia?.height;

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
