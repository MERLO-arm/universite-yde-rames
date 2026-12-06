import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { sanitizeEmail, sanitizeUrl } from '../utils/sanitizeUrl';

interface SEOOverride {
  route: string;
  title?: string;
  description?: string;
  ogImage?: string;
}

function getSiteOrigin(): string {
  const configured = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fallback to browser origin if VITE_SITE_URL is invalid
    }
  }
  return typeof window !== 'undefined' ? window.location.origin : '';
}

function toAbsoluteUrl(value: string | undefined, origin: string): string {
  const safe = sanitizeUrl(value);
  if (!safe) return '';
  if (safe.startsWith('https://')) return safe;
  if (!origin) return safe;
  return `${origin}${safe.startsWith('/') ? safe : `/${safe}`}`;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string): void {
  if (!href) return;
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Updates document title, meta description, canonical, hreflang alternates,
 * absolute Open Graph / Twitter metadata, and Schema.org CollegeOrUniversity JSON-LD.
 */
export function usePageSEO({ route, title, description, ogImage }: SEOOverride) {
  const { data, t, lang } = useSite();
  const location = useLocation();

  useEffect(() => {
    const matched = data.settings.seo.find((entry) => entry.route === route);
    const siteName = t(data.settings.name) || 'Université Lumière de Yaoundé';
    const origin = getSiteOrigin();
    const canonicalPath = location.pathname || route || '/';
    const canonicalUrl = origin ? `${origin}${canonicalPath}` : canonicalPath;

    const finalTitle = title
      ? `${title} — ${siteName}`
      : matched
        ? t(matched.title)
        : siteName;

    const finalDesc = description || (matched ? t(matched.description) : '');
    const rawImage = ogImage || matched?.ogImage || data.home.hero.imageUrl;
    const absoluteImage = toAbsoluteUrl(rawImage, origin);

    document.title = finalTitle;

    upsertMeta('name', 'description', finalDesc);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', siteName);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:title', finalTitle);
    upsertMeta('property', 'og:description', finalDesc);
    upsertMeta('property', 'og:locale', lang === 'fr' ? 'fr_CM' : 'en_CM');
    if (absoluteImage) {
      upsertMeta('property', 'og:image', absoluteImage);
      upsertMeta('name', 'twitter:image', absoluteImage);
    }
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', finalTitle);
    upsertMeta('name', 'twitter:description', finalDesc);

    upsertLink('canonical', canonicalUrl);
    if (origin) {
      upsertLink('alternate', canonicalUrl, 'fr');
      upsertLink('alternate', canonicalUrl, 'en');
      upsertLink('alternate', canonicalUrl, 'x-default');
    }

    // Schema.org CollegeOrUniversity JSON-LD
    const sameAs = [
      sanitizeUrl(data.settings.social.linkedin),
      sanitizeUrl(data.settings.social.facebook),
      sanitizeUrl(data.settings.social.twitter),
      sanitizeUrl(data.settings.social.youtube),
    ].filter(Boolean);

    const safeEmail = sanitizeEmail(data.settings.contact.email);
    const safeLogo = toAbsoluteUrl(data.settings.logoUrl, origin);

    const jsonLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'CollegeOrUniversity',
      name: data.settings.name.fr || siteName,
      alternateName: [data.settings.shortName, data.settings.name.en].filter(Boolean),
      url: origin || canonicalUrl,
      foundingDate: data.settings.foundedYear || undefined,
      telephone: data.settings.contact.phone || undefined,
      email: safeEmail ? `mailto:${safeEmail}` : undefined,
      logo: safeLogo || undefined,
      image: absoluteImage || undefined,
      address: {
        '@type': 'PostalAddress',
        streetAddress: data.settings.contact.address.fr || undefined,
        addressLocality: 'Yaoundé',
        addressCountry: 'CM',
      },
      sameAs: sameAs.length > 0 ? sameAs : undefined,
    };

    const scriptId = 'uly-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(jsonLd);
  }, [
    route,
    title,
    description,
    ogImage,
    lang,
    location.pathname,
    data.settings,
    data.home.hero.imageUrl,
    t,
  ]);
}
