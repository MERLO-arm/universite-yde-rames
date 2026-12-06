import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  fallbackLabel?: string;
}

/**
 * Resilient institutional image component:
 * - Lazy-loaded by default (eager for above-the-fold hero via priority=true)
 * - referrerPolicy="no-referrer"
 * - Graceful architectural fallback container if src is empty or fails to load
 */
export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  priority = false,
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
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

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
