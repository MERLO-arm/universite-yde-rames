import { useEffect } from 'react';
import { useSite } from '../context/SiteContext';

interface SEOOverride {
  route: string;
  title?: string;
  description?: string;
  ogImage?: string;
}

/**
 * Updates document title, meta description, and Open Graph tags dynamically
 * from the Admin-configurable SEO registry or per-entity override (e.g. article/program detail).
 */
export function usePageSEO({ route, title, description, ogImage }: SEOOverride) {
  const { data, t } = useSite();

  useEffect(() => {
    const matched = data.settings.seo.find((entry) => entry.route === route);
    const siteName = t(data.settings.name);

    const finalTitle = title
      ? `${title} — ${siteName}`
      : matched
        ? t(matched.title)
        : siteName;

    const finalDesc = description || (matched ? t(matched.description) : '');
    const finalImage = ogImage || matched?.ogImage || data.home.hero.imageUrl;

    document.title = finalTitle;

    const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
      if (!content) return;
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('name', 'description', finalDesc);
    setMeta('property', 'og:title', finalTitle);
    setMeta('property', 'og:description', finalDesc);
    setMeta('property', 'og:image', finalImage);
  }, [route, title, description, ogImage, data.settings.seo, data.settings.name, data.home.hero.imageUrl, t]);
}
