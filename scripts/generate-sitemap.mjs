#!/usr/bin/env node
import { writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(import.meta.dirname, '..', 'dist');
if (!existsSync(distDir)) {
  console.error('[generate-sitemap] dist/ directory does not exist. Run vite build first.');
  process.exit(1);
}

const rawSiteUrl = (process.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');
const siteUrl = /^https?:\/\//i.test(rawSiteUrl)
  ? rawSiteUrl
  : 'https://universite-lumiere-yaounde.example.cm';

const STATIC_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/a-propos', changefreq: 'monthly', priority: '0.8' },
  { path: '/formations', changefreq: 'weekly', priority: '0.9' },
  { path: '/admissions', changefreq: 'weekly', priority: '0.9' },
  { path: '/recherche-vie-etudiante', changefreq: 'monthly', priority: '0.8' },
  { path: '/actualites', changefreq: 'daily', priority: '0.9' },
  { path: '/contact', changefreq: 'monthly', priority: '0.7' },
  { path: '/mentions-legales', changefreq: 'yearly', priority: '0.3' },
  { path: '/confidentialite', changefreq: 'yearly', priority: '0.3' },
];

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

async function fetchDynamicRoutes() {
  const supabaseUrl = (process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabaseKey = (process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!supabaseUrl || !supabaseKey) {
    return [];
  }

  const headers = {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    Accept: 'application/json',
  };

  const routes = [];
  try {
    const [progRes, pubRes] = await Promise.all([
      fetch(`${supabaseUrl}/rest/v1/programs?select=slug,updated_at`, { headers }),
      fetch(
        `${supabaseUrl}/rest/v1/publications?select=slug,updated_at,published_at&status=eq.published`,
        { headers }
      ),
    ]);

    if (progRes.ok) {
      const programs = await progRes.json();
      for (const item of programs) {
        if (item?.slug) {
          routes.push({
            path: `/formations/${encodeURIComponent(item.slug)}`,
            lastmod: item.updated_at ? String(item.updated_at).slice(0, 10) : undefined,
            changefreq: 'monthly',
            priority: '0.8',
          });
        }
      }
    }

    if (pubRes.ok) {
      const pubs = await pubRes.json();
      for (const item of pubs) {
        if (item?.slug) {
          routes.push({
            path: `/actualites/${encodeURIComponent(item.slug)}`,
            lastmod: (item.updated_at || item.published_at || '').slice(0, 10) || undefined,
            changefreq: 'weekly',
            priority: '0.7',
          });
        }
      }
    }
  } catch (err) {
    console.warn('[generate-sitemap] Skipped Supabase dynamic slugs:', err?.message || err);
  }

  return routes;
}

const today = new Date().toISOString().slice(0, 10);
const dynamicRoutes = await fetchDynamicRoutes();
const allRoutes = [...STATIC_ROUTES, ...dynamicRoutes];

const xmlEntries = allRoutes
  .map((entry) => {
    const loc = `${siteUrl}${entry.path}`;
    const escapedLoc = escapeXml(loc);
    const lastmod = entry.lastmod || today;
    return [
      '  <url>',
      `    <loc>${escapedLoc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${entry.changefreq}</changefreq>`,
      `    <priority>${entry.priority}</priority>`,
      `    <xhtml:link rel="alternate" hreflang="fr" href="${escapedLoc}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${escapedLoc}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapedLoc}" />`,
      '  </url>',
    ].join('\n');
  })
  .join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${xmlEntries}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/

Sitemap: ${siteUrl}/sitemap.xml
`;

writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

console.log(
  `[generate-sitemap] Generated dist/sitemap.xml (${allRoutes.length} URLs) and dist/robots.txt for ${siteUrl}`
);
