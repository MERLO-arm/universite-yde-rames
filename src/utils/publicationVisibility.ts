import type { Publication } from '../types/cms';

/**
 * Returns true only when a publication is explicitly marked 'published'
 * AND its publication timestamp is in the past or present.
 * Note: Database RLS enforces this same rule server-side in production.
 */
export function isPublicationPubliclyVisible(pub: Publication, now = Date.now()): boolean {
  if (pub.status !== 'published') return false;
  if (!pub.publishedAt) return false;
  const ts = Date.parse(pub.publishedAt);
  if (Number.isNaN(ts)) return false;
  return ts <= now;
}
