import type {
  AboutContent,
  AdmissionsContent,
  AlertItem,
  ContactMessage,
  Faculty,
  GovernanceMember,
  HomeContent,
  LegalContent,
  LocalizedText,
  MediaItem,
  Program,
  Publication,
  ResearchCampusContent,
  SiteData,
  SiteSettings,
  TimelineEvent,
} from '../types/cms';
import { sanitizeUrl } from '../utils/sanitizeUrl';

/**
 * Lightweight empty SiteData shell so production builds never statically embed
 * the 100 KB+ demo dataset (`src/data/content.ts`) in the initial JS bundle.
 */
export function createEmptySiteData(): SiteData {
  const emptyLoc = (): LocalizedText => ({ fr: '', en: '' });
  return {
    version: 1,
    settings: {
      isDemo: false,
      name: { fr: 'Université Lumière de Yaoundé', en: 'Lumière University of Yaoundé' },
      shortName: 'ULY',
      motto: { fr: 'Scientia · Dignitas · Progresso', en: 'Scientia · Dignitas · Progresso' },
      foundedYear: 1978,
      logoUrl: '',
      colors: {
        primary: '#0B1D3A',
        primaryLight: '#17335E',
        accent: '#B8924A',
        accentDark: '#8D6B2A',
        surface: '#F8F6F1',
      },
      contact: {
        address: emptyLoc(),
        poBox: '',
        phone: '',
        admissionsPhone: '',
        email: '',
        admissionsEmail: '',
        hours: emptyLoc(),
        coordinates: { lat: 3.8667, lng: 11.5167 },
      },
      social: { linkedin: '', twitter: '', youtube: '', facebook: '' },
      seo: [],
    },
    alerts: [],
    home: {
      blockOrder: [
        'hero',
        'keyFigures',
        'featuredNews',
        'faculties',
        'agenda',
        'testimonials',
        'admissionsBanner',
        'contactCta',
      ],
      hiddenBlocks: [],
      hero: {
        eyebrow: emptyLoc(),
        title: emptyLoc(),
        subtitle: emptyLoc(),
        imageUrl: '',
        imageAlt: emptyLoc(),
        primaryCtaLabel: emptyLoc(),
        primaryCtaLink: '/formations',
        secondaryCtaLabel: emptyLoc(),
        secondaryCtaLink: '/admissions',
      },
      keyFiguresHeading: emptyLoc(),
      keyFigures: [],
      featuredNewsHeading: emptyLoc(),
      featuredNewsIntro: emptyLoc(),
      facultiesHeading: emptyLoc(),
      facultiesIntro: emptyLoc(),
      agendaHeading: emptyLoc(),
      agendaIntro: emptyLoc(),
      testimonialsHeading: emptyLoc(),
      testimonials: [],
      admissionsBlock: {
        eyebrow: emptyLoc(),
        title: emptyLoc(),
        description: emptyLoc(),
        ctaLabel: emptyLoc(),
        ctaLink: '/admissions',
        imageUrl: '',
        imageAlt: emptyLoc(),
      },
      contactCta: {
        title: emptyLoc(),
        description: emptyLoc(),
        buttonLabel: emptyLoc(),
        buttonLink: '/contact',
      },
    },
    about: {
      heroTitle: emptyLoc(),
      heroSubtitle: emptyLoc(),
      heroImageUrl: '',
      rector: {
        name: '',
        title: emptyLoc(),
        quote: emptyLoc(),
        messageParagraphs: [],
        imageUrl: '',
      },
      missionTitle: emptyLoc(),
      missionStatement: emptyLoc(),
      values: [],
      timelineIntro: emptyLoc(),
      timeline: [],
      governanceIntro: emptyLoc(),
      governance: [],
    },
    faculties: [],
    programs: [],
    admissions: {
      heroTitle: emptyLoc(),
      heroSubtitle: emptyLoc(),
      heroImageUrl: '',
      sessionLabel: emptyLoc(),
      steps: [],
      calendar: [],
      tuitionIntro: emptyLoc(),
      tuitionRows: [],
      scholarshipNote: emptyLoc(),
      faqs: [],
    },
    researchCampus: {
      heroTitle: emptyLoc(),
      heroSubtitle: emptyLoc(),
      heroImageUrl: '',
      researchIntro: emptyLoc(),
      labs: [],
      campusIntro: emptyLoc(),
      campusHighlights: [],
      clubs: [],
      gallery: [],
    },
    publications: [],
    media: [],
    legal: {
      mentionsTitle: emptyLoc(),
      mentionsBody: emptyLoc(),
      privacyTitle: emptyLoc(),
      privacyBody: emptyLoc(),
      updatedAt: '',
    },
    messages: [],
  };
}

/**
 * Normalizes a date/timestamp input before persisting to Postgres `date` or `timestamptz`.
 * Empty or whitespace strings become `null` to prevent Postgres 22007 invalid input syntax errors.
 */
export function normalizeNullableDate(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const ms = Date.parse(trimmed);
  if (Number.isNaN(ms)) return null;
  return trimmed;
}

export function normalizeNullableIsoTimestamp(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const ms = Date.parse(trimmed);
  if (Number.isNaN(ms)) return null;
  return new Date(ms).toISOString();
}

export function toDateInputString(value?: string | null): string {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const ms = Date.parse(value);
  if (Number.isNaN(ms)) return '';
  return new Date(ms).toISOString().slice(0, 10);
}

// ============================================================================
// Database Row Interfaces (aligned with 0001_schema_and_rls.sql)
// ============================================================================

export interface DbSiteSettingsRow {
  id: string;
  is_demo: boolean;
  identity: {
    name?: LocalizedText;
    shortName?: string;
    motto?: LocalizedText;
    foundedYear?: number;
    logoUrl?: string;
  };
  colors: SiteSettings['colors'];
  contact: SiteSettings['contact'];
  social: SiteSettings['social'];
  seo: SiteSettings['seo'];
}

export interface DbPageSectionRow {
  id: string;
  page: 'home' | 'about' | 'admissions' | 'research_campus' | 'legal';
  section_key: string;
  content: Record<string, unknown>;
  block_order: number;
}

export interface DbFacultyRow {
  id: string;
  code: string;
  name: LocalizedText;
  dean: string;
  description: LocalizedText;
  building: LocalizedText;
  email: string;
  image_url: string;
  sort_order: number;
}

export interface DbProgramRow {
  id: string;
  slug: string;
  faculty_id: string;
  level: Program['level'];
  title: LocalizedText;
  duration: LocalizedText;
  language: LocalizedText;
  credits: string;
  tuition_yearly_fcfa: number;
  summary: LocalizedText;
  objectives: LocalizedText;
  prerequisites: LocalizedText;
  curriculum: LocalizedText[];
  careers: LocalizedText[];
  coordinator: string;
  image_url: string;
}

export interface DbGovernanceRow {
  id: string;
  name: string;
  role: LocalizedText;
  department: LocalizedText;
  bio: LocalizedText;
  email: string;
  image_url: string;
  sort_order: number;
}

export interface DbTimelineRow {
  id: string;
  year: string;
  decade: string;
  title: LocalizedText;
  summary: LocalizedText;
  details: LocalizedText;
  image_url: string;
  image_caption: LocalizedText | null;
  sort_order: number;
}

export interface DbAlertRow {
  id: string;
  severity: AlertItem['severity'];
  active: boolean;
  show_popup: boolean;
  start_date: string;
  end_date: string;
  title: LocalizedText;
  message: LocalizedText;
  cta_label: LocalizedText | null;
  cta_link: string;
}

export interface DbPublicationRow {
  id: string;
  slug: string;
  template: Publication['template'];
  status: Publication['status'];
  featured: boolean;
  published_at: string | null;
  scheduled_for: string | null;
  author: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  image_url: string;
  image_alt: LocalizedText;
  template_meta: Record<string, unknown> | null;
}

export interface DbMediaAssetRow {
  id: string;
  path: string;
  public_url: string;
  filename: string;
  mime: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  alt_fr: string;
  alt_en: string;
  created_at: string;
}

export interface DbContactMessageRow {
  id: string;
  kind: 'contact' | 'admission';
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  program_interest: string;
  message: string;
  read_at: string | null;
  created_at: string;
}

// ============================================================================
// Bidirectional Mappers
// ============================================================================

export function mapDbSettingsToApp(row: DbSiteSettingsRow | null, fallback: SiteSettings): SiteSettings {
  if (!row) return fallback;
  return {
    isDemo: Boolean(row.is_demo),
    name: row.identity?.name ?? fallback.name,
    shortName: row.identity?.shortName ?? fallback.shortName,
    motto: row.identity?.motto ?? fallback.motto,
    foundedYear: row.identity?.foundedYear ?? fallback.foundedYear,
    logoUrl: sanitizeUrl(row.identity?.logoUrl) || '',
    colors: { ...fallback.colors, ...(row.colors || {}) },
    contact: { ...fallback.contact, ...(row.contact || {}) },
    social: {
      linkedin: sanitizeUrl(row.social?.linkedin) || '',
      twitter: sanitizeUrl(row.social?.twitter) || '',
      youtube: sanitizeUrl(row.social?.youtube) || '',
      facebook: sanitizeUrl(row.social?.facebook) || '',
    },
    seo: Array.isArray(row.seo) ? row.seo : fallback.seo,
  };
}

export function mapAppSettingsToDb(settings: SiteSettings): DbSiteSettingsRow {
  return {
    id: 'default',
    is_demo: Boolean(settings.isDemo),
    identity: {
      name: settings.name,
      shortName: settings.shortName,
      motto: settings.motto,
      foundedYear: settings.foundedYear,
      logoUrl: sanitizeUrl(settings.logoUrl),
    },
    colors: settings.colors,
    contact: settings.contact,
    social: {
      linkedin: sanitizeUrl(settings.social.linkedin),
      twitter: sanitizeUrl(settings.social.twitter),
      youtube: sanitizeUrl(settings.social.youtube),
      facebook: sanitizeUrl(settings.social.facebook),
    },
    seo: settings.seo.map((entry) => ({
      ...entry,
      ogImage: entry.ogImage ? sanitizeUrl(entry.ogImage) : undefined,
    })),
  };
}

export function mapDbFacultyToApp(row: DbFacultyRow): Faculty {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    dean: row.dean,
    description: row.description,
    building: row.building,
    email: row.email,
    imageUrl: sanitizeUrl(row.image_url),
  };
}

export function mapAppFacultyToDb(faculty: Faculty, sortOrder: number): DbFacultyRow {
  return {
    id: faculty.id,
    code: faculty.code,
    name: faculty.name,
    dean: faculty.dean,
    description: faculty.description,
    building: faculty.building,
    email: faculty.email,
    image_url: sanitizeUrl(faculty.imageUrl),
    sort_order: sortOrder,
  };
}

export function mapDbProgramToApp(row: DbProgramRow): Program {
  return {
    id: row.id,
    slug: row.slug,
    facultyId: row.faculty_id,
    level: row.level,
    title: row.title,
    duration: row.duration,
    language: row.language,
    credits: row.credits,
    tuitionYearlyFcfa: Number(row.tuition_yearly_fcfa) || 0,
    summary: row.summary,
    objectives: row.objectives,
    prerequisites: row.prerequisites,
    curriculum: Array.isArray(row.curriculum) ? row.curriculum : [],
    careers: Array.isArray(row.careers) ? row.careers : [],
    coordinator: row.coordinator,
    imageUrl: sanitizeUrl(row.image_url),
  };
}

export function mapAppProgramToDb(program: Program): DbProgramRow {
  return {
    id: program.id,
    slug: program.slug,
    faculty_id: program.facultyId,
    level: program.level,
    title: program.title,
    duration: program.duration,
    language: program.language,
    credits: program.credits,
    tuition_yearly_fcfa: Math.max(0, Math.round(Number(program.tuitionYearlyFcfa) || 0)),
    summary: program.summary,
    objectives: program.objectives,
    prerequisites: program.prerequisites,
    curriculum: program.curriculum,
    careers: program.careers,
    coordinator: program.coordinator,
    image_url: sanitizeUrl(program.imageUrl),
  };
}

export function mapDbGovernanceToApp(row: DbGovernanceRow): GovernanceMember {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    department: row.department,
    bio: row.bio,
    email: row.email,
    imageUrl: sanitizeUrl(row.image_url) || undefined,
  };
}

export function mapAppGovernanceToDb(member: GovernanceMember, sortOrder: number): DbGovernanceRow {
  return {
    id: member.id,
    name: member.name,
    role: member.role,
    department: member.department,
    bio: member.bio,
    email: member.email,
    image_url: sanitizeUrl(member.imageUrl),
    sort_order: sortOrder,
  };
}

export function mapDbTimelineToApp(row: DbTimelineRow): TimelineEvent {
  return {
    id: row.id,
    year: row.year,
    decade: row.decade,
    title: row.title,
    summary: row.summary,
    details: row.details,
    imageUrl: sanitizeUrl(row.image_url) || undefined,
    imageCaption: row.image_caption || undefined,
  };
}

export function mapAppTimelineToDb(ev: TimelineEvent, sortOrder: number): DbTimelineRow {
  return {
    id: ev.id,
    year: ev.year,
    decade: ev.decade,
    title: ev.title,
    summary: ev.summary,
    details: ev.details,
    image_url: sanitizeUrl(ev.imageUrl),
    image_caption: ev.imageCaption ?? null,
    sort_order: sortOrder,
  };
}

export function mapDbAlertToApp(row: DbAlertRow): AlertItem {
  return {
    id: row.id,
    severity: row.severity,
    active: Boolean(row.active),
    showPopup: Boolean(row.show_popup),
    startDate: toDateInputString(row.start_date),
    endDate: toDateInputString(row.end_date),
    title: row.title,
    message: row.message,
    ctaLabel: row.cta_label ?? undefined,
    ctaLink: sanitizeUrl(row.cta_link, { allowMailtoTel: true }) || undefined,
  };
}

export function mapAppAlertToDb(alert: AlertItem): DbAlertRow {
  const today = new Date().toISOString().slice(0, 10);
  const start = normalizeNullableDate(alert.startDate) || today;
  const end = normalizeNullableDate(alert.endDate) || start;
  return {
    id: alert.id,
    severity: alert.severity,
    active: Boolean(alert.active),
    show_popup: Boolean(alert.showPopup),
    start_date: start,
    end_date: end < start ? start : end,
    title: alert.title,
    message: alert.message,
    cta_label: alert.ctaLabel ?? null,
    cta_link: sanitizeUrl(alert.ctaLink, { allowMailtoTel: true }),
  };
}

export function mapDbPublicationToApp(row: DbPublicationRow): Publication {
  const meta = (row.template_meta || {}) as Record<string, unknown>;
  const pub: Publication = {
    id: row.id,
    slug: row.slug,
    template: row.template,
    status: row.status,
    featured: Boolean(row.featured),
    publishedAt: toDateInputString(row.published_at) || new Date().toISOString().slice(0, 10),
    scheduledFor: row.scheduled_for ? toDateInputString(row.scheduled_for) : undefined,
    author: row.author,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    imageUrl: sanitizeUrl(row.image_url),
    imageAlt: row.image_alt,
  };

  if (row.template === 'event' && Object.keys(meta).length > 0) {
    const evMeta = meta as unknown as Publication['eventMeta'];
    if (evMeta) {
      pub.eventMeta = {
        ...evMeta,
        registrationUrl: sanitizeUrl(evMeta.registrationUrl, { allowMailtoTel: true }) || undefined,
      };
    }
  } else if (row.template === 'communique' && Object.keys(meta).length > 0) {
    pub.communiqueMeta = meta as unknown as Publication['communiqueMeta'];
  } else if (row.template === 'call' && Object.keys(meta).length > 0) {
    pub.callMeta = meta as unknown as Publication['callMeta'];
  } else if (row.template === 'results' && Object.keys(meta).length > 0) {
    pub.resultsMeta = meta as unknown as Publication['resultsMeta'];
  }

  return pub;
}

export function mapAppPublicationToDb(pub: Publication): DbPublicationRow {
  let templateMeta: Record<string, unknown> = {};
  if (pub.template === 'event' && pub.eventMeta) {
    templateMeta = {
      ...pub.eventMeta,
      registrationUrl: sanitizeUrl(pub.eventMeta.registrationUrl, { allowMailtoTel: true }),
    };
  } else if (pub.template === 'communique' && pub.communiqueMeta) {
    templateMeta = { ...pub.communiqueMeta };
  } else if (pub.template === 'call' && pub.callMeta) {
    templateMeta = { ...pub.callMeta };
  } else if (pub.template === 'results' && pub.resultsMeta) {
    templateMeta = { ...pub.resultsMeta };
  }

  return {
    id: pub.id,
    slug: pub.slug,
    template: pub.template,
    status: pub.status,
    featured: Boolean(pub.featured),
    published_at:
      pub.status === 'published'
        ? normalizeNullableIsoTimestamp(pub.publishedAt) || new Date().toISOString()
        : normalizeNullableIsoTimestamp(pub.publishedAt),
    scheduled_for:
      pub.status === 'scheduled'
        ? normalizeNullableIsoTimestamp(pub.scheduledFor || pub.publishedAt)
        : normalizeNullableIsoTimestamp(pub.scheduledFor),
    author: pub.author,
    title: pub.title,
    excerpt: pub.excerpt,
    body: pub.body,
    image_url: sanitizeUrl(pub.imageUrl),
    image_alt: pub.imageAlt,
    template_meta: templateMeta,
  };
}

export function mapDbMediaToApp(row: DbMediaAssetRow): MediaItem {
  return {
    id: row.id,
    url: sanitizeUrl(row.public_url),
    filename: row.filename,
    alt: {
      fr: row.alt_fr || '',
      en: row.alt_en || '',
    },
    uploadedAt: toDateInputString(row.created_at),
    dimensions: row.width && row.height ? `${row.width}×${row.height}` : undefined,
    path: row.path,
    mime: row.mime,
    sizeBytes: row.size_bytes,
    width: row.width ?? undefined,
    height: row.height ?? undefined,
  };
}

export function mapDbMessageToApp(row: DbContactMessageRow): ContactMessage {
  return {
    id: row.id,
    source: row.kind === 'admission' ? 'admissions' : 'contact',
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || undefined,
    subject: row.subject,
    programInterest: row.program_interest || undefined,
    message: row.message,
    createdAt: row.created_at,
    read: Boolean(row.read_at),
  };
}

export function mergePageSectionsIntoSiteData(
  base: SiteData,
  sections: DbPageSectionRow[]
): Pick<SiteData, 'home' | 'about' | 'admissions' | 'researchCampus' | 'legal'> {
  let home: HomeContent = base.home;
  let about: AboutContent = base.about;
  let admissions: AdmissionsContent = base.admissions;
  let researchCampus: ResearchCampusContent = base.researchCampus;
  let legal: LegalContent = base.legal;

  for (const row of sections) {
    if (row.page === 'home' && row.section_key === 'main') {
      home = { ...home, ...(row.content as Partial<HomeContent>) };
    } else if (row.page === 'about' && row.section_key === 'main') {
      about = {
        ...about,
        ...(row.content as Partial<AboutContent>),
        timeline: base.about.timeline,
        governance: base.about.governance,
      };
    } else if (row.page === 'admissions' && row.section_key === 'main') {
      admissions = { ...admissions, ...(row.content as Partial<AdmissionsContent>) };
    } else if (row.page === 'research_campus' && row.section_key === 'main') {
      researchCampus = { ...researchCampus, ...(row.content as Partial<ResearchCampusContent>) };
    } else if (row.page === 'legal' && row.section_key === 'main') {
      legal = { ...legal, ...(row.content as Partial<LegalContent>) };
    }
  }

  return { home, about, admissions, researchCampus, legal };
}
