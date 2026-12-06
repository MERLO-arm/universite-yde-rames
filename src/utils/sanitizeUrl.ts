/**
 * Strict URL sanitizer used both on write (Admin inputs) and on render (links/images).
 * Allows:
 * - Relative internal paths starting with a single '/' (not '//')
 * - HTTPS URLs ('https://...')
 * - Optionally 'mailto:' and 'tel:' links (for anchor hrefs, not image src)
 * - Empty string (returns '')
 *
 * Rejects javascript:, data:, vbscript:, file:, http:// (non-TLS), and protocol-relative '//' URLs.
 * Note: Database CHECK constraints enforce the same rule server-side for persisted URL columns.
 */
export interface SanitizeUrlOptions {
  allowMailtoTel?: boolean;
  allowDataImage?: boolean;
}

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

export function sanitizeUrl(raw?: string | null, options: SanitizeUrlOptions = {}): string {
  if (!raw) return '';
  const cleaned = raw.replace(CONTROL_CHARS_RE, '').trim();
  if (!cleaned) return '';

  // Internal relative path: must start with single '/' (not '//')
  if (cleaned.startsWith('/')) {
    if (cleaned.startsWith('//') || cleaned.startsWith('/\\')) {
      return '';
    }
    return cleaned;
  }

  // Optional mailto: / tel: for links
  if (options.allowMailtoTel) {
    if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(cleaned)) {
      return cleaned;
    }
    if (/^tel:[+0-9()\s.-]{5,25}$/i.test(cleaned)) {
      return cleaned;
    }
  }

  // Optional data:image/* ONLY when explicitly allowed in isolated demo mode
  if (options.allowDataImage) {
    if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(cleaned)) {
      return cleaned;
    }
  }

  // Strict HTTPS external URLs only
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }

  return '';
}

export function isValidSafeUrl(raw?: string | null, options: SanitizeUrlOptions = {}): boolean {
  if (!raw || !raw.trim()) return true; // empty is allowed for optional fields
  return sanitizeUrl(raw, options) !== '';
}

export function sanitizeEmail(raw?: string | null): string {
  if (!raw) return '';
  const cleaned = raw.replace(CONTROL_CHARS_RE, '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned) ? cleaned : '';
}
