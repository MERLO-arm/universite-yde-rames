import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Standalone Node 22 unit test runner for Phase 2 mappers, URL sanitizer,
 * and publication visibility guards (uses Node 22 native stripTypeScriptTypes).
 */
async function importTs(relPath) {
  const fullPath = path.resolve(process.cwd(), relPath);
  const src = fs.readFileSync(fullPath, 'utf8');
  // Rewrite relative extensionless imports to data URLs recursively
  const importRegex = /from\s+['"](\.[^'"]+)['"]/g;
  let rewritten = src;
  const matches = [...src.matchAll(importRegex)];
  for (const m of matches) {
    const spec = m[1];
    const resolved = path.resolve(path.dirname(fullPath), spec.endsWith('.ts') ? spec : `${spec}.ts`);
    if (fs.existsSync(resolved)) {
      const childJs = await transpileToDataUrl(resolved);
      rewritten = rewritten.replaceAll(`'${spec}'`, `'${childJs}'`).replaceAll(`"${spec}"`, `"${childJs}"`);
    }
  }
  const stripped = stripTypeScriptTypes(rewritten, { mode: 'strip' });
  const dataUrl = `data:text/javascript;base64,${Buffer.from(stripped, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

async function transpileToDataUrl(absPath) {
  const src = fs.readFileSync(absPath, 'utf8');
  const stripped = stripTypeScriptTypes(src, { mode: 'strip' });
  return `data:text/javascript;base64,${Buffer.from(stripped, 'utf8').toString('base64')}`;
}

void pathToFileURL;

const { sanitizeUrl, isValidSafeUrl, sanitizeEmail } = await importTs('src/utils/sanitizeUrl.ts');
const { isPublicationPubliclyVisible } = await importTs('src/utils/publicationVisibility.ts');
const mappers = await importTs('src/services/mappers.ts');

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

test('sanitizeUrl rejects javascript:, data:, vbscript:, http:, and protocol-relative URLs', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('  JaVaScRiPt:alert(1)  '), '');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeUrl('vbscript:msgbox(1)'), '');
  assert.equal(sanitizeUrl('http://insecure.example.com'), '');
  assert.equal(sanitizeUrl('//evil.example.com/phish'), '');
  assert.equal(isValidSafeUrl('javascript:void(0)'), false);
});

test('sanitizeUrl allows internal relative paths, https URLs, and opt-in mailto/tel', () => {
  assert.equal(sanitizeUrl('/admissions'), '/admissions');
  assert.equal(sanitizeUrl('https://uly-yaounde.cm/doc?id=1'), 'https://uly-yaounde.cm/doc?id=1');
  assert.equal(
    sanitizeUrl('mailto:admissions@uly-yaounde.cm', { allowMailtoTel: true }),
    'mailto:admissions@uly-yaounde.cm'
  );
  assert.equal(sanitizeUrl('tel:+237222004180', { allowMailtoTel: true }), 'tel:+237222004180');
  assert.equal(sanitizeUrl('mailto:admissions@uly-yaounde.cm'), '');
  assert.equal(sanitizeEmail('rectorat@uly-yaounde.cm'), 'rectorat@uly-yaounde.cm');
  assert.equal(sanitizeEmail('not-an-email'), '');
});

test('publication visibility guard hides draft, scheduled, archived, and future publishedAt items', () => {
  const now = Date.parse('2026-06-01T12:00:00Z');
  assert.equal(isPublicationPubliclyVisible({ status: 'draft', publishedAt: '2026-01-01' }, now), false);
  assert.equal(isPublicationPubliclyVisible({ status: 'scheduled', publishedAt: '2026-01-01' }, now), false);
  assert.equal(isPublicationPubliclyVisible({ status: 'archived', publishedAt: '2026-01-01' }, now), false);
  assert.equal(isPublicationPubliclyVisible({ status: 'published', publishedAt: '2026-07-01' }, now), false);
  assert.equal(isPublicationPubliclyVisible({ status: 'published', publishedAt: '2026-05-01' }, now), true);
});

test('publication mapper round-trips eventMeta and strips unsafe URLs', () => {
  const appPub = {
    id: 'pub-ev-1',
    slug: 'colloque-test',
    template: 'event',
    status: 'scheduled',
    featured: false,
    publishedAt: '',
    scheduledFor: '2026-07-10',
    author: 'Rectorat',
    title: { fr: 'Colloque', en: 'Symposium' },
    excerpt: { fr: 'Résumé', en: 'Summary' },
    body: { fr: 'Corps', en: 'Body' },
    imageUrl: 'javascript:alert(1)',
    imageAlt: { fr: 'Alt FR', en: 'Alt EN' },
    eventMeta: {
      startDate: '2026-07-15',
      time: '09h00',
      location: { fr: 'Yaoundé', en: 'Yaoundé' },
      organizer: { fr: 'ULY', en: 'ULY' },
      registrationUrl: 'javascript:alert(2)',
    },
  };

  const dbRow = mappers.mapAppPublicationToDb(appPub);
  assert.equal(dbRow.published_at, null, 'Empty publishedAt must serialize to null');
  assert.ok(dbRow.scheduled_for?.startsWith('2026-07-10'), 'scheduledFor must serialize to ISO timestamp');
  assert.equal(dbRow.image_url, '', 'Unsafe image URL must be stripped');
  assert.equal(dbRow.template_meta.registrationUrl, '', 'Unsafe registrationUrl must be stripped');

  const roundTrip = mappers.mapDbPublicationToApp(dbRow);
  assert.equal(roundTrip.eventMeta?.startDate, '2026-07-15');
  assert.equal(roundTrip.eventMeta?.registrationUrl, undefined);
});

test('media mapper maps alt_fr/alt_en and dimensions cleanly', () => {
  const item = mappers.mapDbMediaToApp({
    id: 'm-1',
    path: '2026/campus.webp',
    public_url: 'https://proj.supabase.co/storage/v1/object/public/campus-media/2026/campus.webp',
    filename: 'campus.webp',
    mime: 'image/webp',
    size_bytes: 120000,
    width: 1600,
    height: 900,
    alt_fr: 'Cour principale',
    alt_en: 'Main quadrangle',
    created_at: '2026-05-01T10:00:00Z',
  });
  assert.deepEqual(item.alt, { fr: 'Cour principale', en: 'Main quadrangle' });
  assert.equal(item.dimensions, '1600×900');
  assert.equal(item.path, '2026/campus.webp');
});

test('contact message mapper maps kind=admission to source=admissions and read_at to read boolean', () => {
  const msg = mappers.mapDbMessageToApp({
    id: 'msg-1',
    kind: 'admission',
    full_name: 'Amina Test',
    email: 'amina@example.com',
    phone: '+237600000000',
    subject: 'Master OHADA',
    program_interest: 'Master OHADA',
    message: 'Bonjour',
    read_at: null,
    created_at: '2026-05-01T10:00:00Z',
  });
  assert.equal(msg.source, 'admissions');
  assert.equal(msg.read, false);
});

test('normalizeNullableDate returns null for empty or malformed dates', () => {
  assert.equal(mappers.normalizeNullableDate(''), null);
  assert.equal(mappers.normalizeNullableDate('   '), null);
  assert.equal(mappers.normalizeNullableDate('not-a-date'), null);
  assert.equal(mappers.normalizeNullableDate('2026-06-15'), '2026-06-15');
});

console.log(`\nAll ${passed} mapper & security unit tests passed.`);
