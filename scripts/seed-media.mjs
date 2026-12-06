#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import path from 'node:path';

const rawSupabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const allowLocal = process.argv.includes('--allow-local');

if (!rawSupabaseUrl || !serviceRoleKey) {
  console.error('[seed-media] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable.');
  process.exit(1);
}

const isHttps = rawSupabaseUrl.startsWith('https://');
const isLoopback = /^http:\/\/(127\.0\.0\.1|localhost)(:[0-9]+)?$/i.test(rawSupabaseUrl);
if (!isHttps && !(allowLocal && isLoopback)) {
  console.error('[seed-media] Refusing non-HTTPS SUPABASE_URL (pass --allow-local for local dev only).');
  process.exit(1);
}

const BUCKET = 'campus-media';
const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const WEBP_DIR = path.join(REPO_ROOT, 'src', 'assets', 'images', 'webp');

const ASSETS = [
  {
    key: 'campusHero',
    mediaId: 'media-1',
    localFile: 'campus_hero_yaounde_1796524837833-1600.webp',
    storagePath: 'institutional/campus-hero-yaounde.webp',
    responsiveVariants: [
      { localFile: 'campus_hero_yaounde_1796524837833-640.webp', storagePath: 'institutional/campus-hero-yaounde-640.webp' },
      { localFile: 'campus_hero_yaounde_1796524837833-768.webp', storagePath: 'institutional/campus-hero-yaounde-768.webp' },
      { localFile: 'campus_hero_yaounde_1796524837833-1024.webp', storagePath: 'institutional/campus-hero-yaounde-1024.webp' },
    ],
    filename: 'campus-hero-yaounde.webp',
    width: 1376,
    height: 768,
    alt_fr: 'Cour d’honneur et pavillon central de l’Université Lumière de Yaoundé',
    alt_en: 'Main quadrangle and central pavilion of Lumière University of Yaoundé',
  },
  {
    key: 'library',
    mediaId: 'media-2',
    localFile: 'academic_library_hall_1796524838457-1024.webp',
    storagePath: 'institutional/academic-library-hall.webp',
    responsiveVariants: [
      { localFile: 'academic_library_hall_1796524838457-640.webp', storagePath: 'institutional/academic-library-hall-640.webp' },
      { localFile: 'academic_library_hall_1796524838457-768.webp', storagePath: 'institutional/academic-library-hall-768.webp' },
    ],
    filename: 'academic-library-hall.webp',
    width: 1024,
    height: 764,
    alt_fr: 'Grande salle de lecture de la Bibliothèque centrale',
    alt_en: 'Main reading hall of the Central Research Library',
  },
  {
    key: 'scienceLab',
    mediaId: 'media-3',
    localFile: 'science_research_lab_1796524839052-1024.webp',
    storagePath: 'institutional/science-research-lab.webp',
    responsiveVariants: [
      { localFile: 'science_research_lab_1796524839052-640.webp', storagePath: 'institutional/science-research-lab-640.webp' },
      { localFile: 'science_research_lab_1796524839052-768.webp', storagePath: 'institutional/science-research-lab-768.webp' },
    ],
    filename: 'science-research-lab.webp',
    width: 1024,
    height: 764,
    alt_fr: 'Chercheurs au laboratoire de biotechnologie et sciences appliquées',
    alt_en: 'Researchers inside the biotechnology and applied sciences laboratory',
  },
  {
    key: 'graduation',
    mediaId: 'media-4',
    localFile: 'graduation_commencement_1796524841170-1024.webp',
    storagePath: 'institutional/graduation-commencement.webp',
    responsiveVariants: [
      { localFile: 'graduation_commencement_1796524841170-640.webp', storagePath: 'institutional/graduation-commencement-640.webp' },
      { localFile: 'graduation_commencement_1796524841170-768.webp', storagePath: 'institutional/graduation-commencement-768.webp' },
    ],
    filename: 'graduation-commencement.webp',
    width: 1024,
    height: 764,
    alt_fr: 'Cérémonie de remise solennelle des diplômes dans la cour d’honneur',
    alt_en: 'Commencement ceremony in the central quadrangle',
  },
  {
    key: 'rector',
    mediaId: 'media-5',
    localFile: 'rector_portrait_1796524840906-1024.webp',
    storagePath: 'institutional/rector-portrait.webp',
    responsiveVariants: [
      { localFile: 'rector_portrait_1796524840906-640.webp', storagePath: 'institutional/rector-portrait-640.webp' },
      { localFile: 'rector_portrait_1796524840906-768.webp', storagePath: 'institutional/rector-portrait-768.webp' },
    ],
    filename: 'rector-portrait.webp',
    width: 896,
    height: 1200,
    alt_fr: 'Portrait officiel du Recteur Pr. Emmanuel Nkoa Biloa',
    alt_en: 'Official portrait of Rector Prof. Emmanuel Nkoa Biloa',
  },
  {
    key: 'studentLife',
    mediaId: 'media-6',
    localFile: 'campus_student_life_1796524841146-1024.webp',
    storagePath: 'institutional/campus-student-life.webp',
    responsiveVariants: [
      { localFile: 'campus_student_life_1796524841146-640.webp', storagePath: 'institutional/campus-student-life-640.webp' },
      { localFile: 'campus_student_life_1796524841146-768.webp', storagePath: 'institutional/campus-student-life-768.webp' },
    ],
    filename: 'campus-student-life.webp',
    width: 1024,
    height: 572,
    alt_fr: 'Étudiants réunis à l’amphithéâtre extérieur du campus de Yaoundé',
    alt_en: 'Students gathered at the outdoor hillside amphitheater in Yaoundé',
  },
];

async function restRequest(pathWithQuery, { method = 'GET', body, prefer } = {}) {
  const headers = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (prefer) headers['Prefer'] = prefer;
  const res = await fetch(`${rawSupabaseUrl}/rest/v1/${pathWithQuery}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`REST ${method} ${pathWithQuery} failed (${res.status}): ${text}`);
  }
  return text ? JSON.parse(text) : null;
}

async function uploadToStorage(storagePath, bytes) {
  let res;
  let lastErrText = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    res = await fetch(`${rawSupabaseUrl}/storage/v1/object/${BUCKET}/${storagePath}`, {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': 'image/webp',
        'Cache-Control': '31536000',
        'x-upsert': 'true',
      },
      body: bytes,
    });
    if (res.ok) break;
    lastErrText = await res.text();
    if (res.status < 500 || attempt === 3) {
      throw new Error(`Storage upload ${storagePath} failed (${res.status}): ${lastErrText.slice(0, 300)}`);
    }
    await new Promise((r) => setTimeout(r, 800 * attempt));
  }
  const publicUrl = `${rawSupabaseUrl}/storage/v1/object/public/${BUCKET}/${storagePath}`;
  if (publicUrl.includes('/assets/')) {
    throw new Error(`Refusing Vite hashed path in URL: ${publicUrl}`);
  }
  if (!isHttps && !(allowLocal && isLoopback)) {
    throw new Error(`Refusing non-HTTPS URL: ${publicUrl}`);
  }
  return publicUrl;
}

async function main() {
  const urls = {};
  const mediaRows = [];

  for (const asset of ASSETS) {
    const filePath = path.join(WEBP_DIR, asset.localFile);
    const bytes = readFileSync(filePath);
    const publicUrl = await uploadToStorage(asset.storagePath, bytes);

    // Verify public URL responds HTTP 200
    const check = await fetch(publicUrl, { method: 'HEAD' });
    if (!check.ok) {
      throw new Error(`Public image URL unreachable (${check.status}): ${publicUrl}`);
    }

    urls[asset.key] = publicUrl;

    for (const variant of asset.responsiveVariants || []) {
      const vBytes = readFileSync(path.join(WEBP_DIR, variant.localFile));
      const vUrl = await uploadToStorage(variant.storagePath, vBytes);
      const vCheck = await fetch(vUrl, { method: 'HEAD' });
      if (!vCheck.ok) {
        throw new Error(`Public responsive variant unreachable (${vCheck.status}): ${vUrl}`);
      }
      console.log(`UPLOADED ${variant.storagePath} (${vBytes.byteLength} B) -> HTTP ${vCheck.status}`);
    }

    mediaRows.push({
      id: asset.mediaId,
      path: asset.storagePath,
      public_url: publicUrl,
      filename: asset.filename,
      alt_fr: asset.alt_fr,
      alt_en: asset.alt_en,
      mime: 'image/webp',
      size_bytes: bytes.byteLength,
      width: asset.width,
      height: asset.height,
      uploaded_by: null,
    });
    console.log(`UPLOADED ${asset.storagePath} (${bytes.byteLength} B) -> HTTP ${check.status}`);
  }

  await restRequest('media_assets?on_conflict=id', {
    method: 'POST',
    prefer: 'resolution=merge-duplicates',
    body: mediaRows,
  });
  console.log(`UPSERTED ${mediaRows.length} rows into public.media_assets`);

  const facultyImages = {
    'fac-sciences': urls.scienceLab,
    'fac-droit': urls.library,
    'fac-medecine': urls.scienceLab,
    'fac-eco': urls.campusHero,
    'fac-lettres': urls.studentLife,
  };
  for (const [id, image_url] of Object.entries(facultyImages)) {
    await restRequest(`faculties?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { image_url },
    });
  }
  console.log(`UPDATED ${Object.keys(facultyImages).length} faculties`);

  const programImages = {
    'prog-ia-data': urls.scienceLab,
    'prog-droit-ohada': urls.library,
    'prog-sante-publique': urls.scienceLab,
    'prog-licence-eco': urls.campusHero,
    'prog-licence-sciences': urls.scienceLab,
    'prog-licence-traduction': urls.studentLife,
    'prog-doctorat-energie': urls.scienceLab,
    'prog-doctorat-droit': urls.library,
  };
  for (const [id, image_url] of Object.entries(programImages)) {
    await restRequest(`programs?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { image_url },
    });
  }
  console.log(`UPDATED ${Object.keys(programImages).length} programs`);

  const publicationImages = {
    'pub-1': urls.scienceLab,
    'pub-2': urls.graduation,
    'pub-3': urls.library,
    'pub-4': urls.campusHero,
    'pub-5': urls.studentLife,
    'pub-6': urls.campusHero,
    'pub-7': urls.scienceLab,
    'pub-8': urls.library,
  };
  for (const [id, image_url] of Object.entries(publicationImages)) {
    await restRequest(`publications?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { image_url },
    });
  }
  console.log(`UPDATED ${Object.keys(publicationImages).length} publications`);

  await restRequest('governance_members?id=eq.gov-1', {
    method: 'PATCH',
    body: { image_url: urls.rector },
  });
  console.log('UPDATED governance_members (gov-1)');

  const timelineImages = {
    'tl-1978': urls.campusHero,
    'tl-1986': urls.library,
    'tl-2014': urls.scienceLab,
    'tl-2021': urls.studentLife,
  };
  for (const [id, image_url] of Object.entries(timelineImages)) {
    await restRequest(`timeline_events?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { image_url },
    });
  }
  console.log(`UPDATED ${Object.keys(timelineImages).length} timeline_events`);

  // Patch page_sections JSONB image URLs while preserving all editorial text
  const sections = await restRequest('page_sections?select=id,content');
  const labImages = {
    'lab-bio': urls.scienceLab,
    'lab-lse': urls.campusHero,
    'lab-ia': urls.scienceLab,
    'lab-droit': urls.library,
  };
  const galleryImages = {
    'gal-1': urls.campusHero,
    'gal-2': urls.library,
    'gal-3': urls.scienceLab,
    'gal-4': urls.graduation,
    'gal-5': urls.studentLife,
  };

  for (const sec of sections) {
    const content = structuredClone(sec.content || {});
    if (sec.id === 'sec-home-main') {
      if (content.hero) content.hero.imageUrl = urls.campusHero;
      if (content.admissionsBlock) content.admissionsBlock.imageUrl = urls.graduation;
    } else if (sec.id === 'sec-about-main') {
      content.heroImageUrl = urls.campusHero;
      if (content.rector) content.rector.imageUrl = urls.rector;
    } else if (sec.id === 'sec-admissions-main') {
      content.heroImageUrl = urls.graduation;
    } else if (sec.id === 'sec-research-main') {
      content.heroImageUrl = urls.studentLife;
      if (Array.isArray(content.labs)) {
        content.labs = content.labs.map((lab) =>
          labImages[lab.id] ? { ...lab, imageUrl: labImages[lab.id] } : lab
        );
      }
      if (Array.isArray(content.gallery)) {
        content.gallery = content.gallery.map((item) =>
          galleryImages[item.id] ? { ...item, imageUrl: galleryImages[item.id] } : item
        );
      }
    }
    await restRequest(`page_sections?id=eq.${encodeURIComponent(sec.id)}`, {
      method: 'PATCH',
      body: { content },
    });
  }
  console.log(`UPDATED ${sections.length} page_sections`);

  // Patch site_settings.seo[*].ogImage
  const settingsRows = await restRequest("site_settings?id=eq.default&select=id,seo");
  if (settingsRows?.[0]?.seo && Array.isArray(settingsRows[0].seo)) {
    const ogByRoute = {
      '/': urls.campusHero,
      '/a-propos': urls.rector,
      '/formations': urls.library,
      '/admissions': urls.graduation,
      '/recherche-vie-etudiante': urls.scienceLab,
      '/actualites': urls.studentLife,
      '/contact': urls.campusHero,
    };
    const nextSeo = settingsRows[0].seo.map((entry) =>
      ogByRoute[entry.route] ? { ...entry, ogImage: ogByRoute[entry.route] } : entry
    );
    await restRequest('site_settings?id=eq.default', {
      method: 'PATCH',
      body: { seo: nextSeo },
    });
    console.log(`UPDATED site_settings.seo ogImage (${nextSeo.length} routes)`);
  }

  console.log('OK: All 6 institutional WebP assets seeded into campus-media and database.');
}

main().catch((err) => {
  console.error('[seed-media] ERROR:', err?.message || err);
  process.exit(1);
});
