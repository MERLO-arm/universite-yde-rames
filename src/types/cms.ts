export type Language = 'fr' | 'en';

export interface LocalizedText {
  fr: string;
  en: string;
}

export type AdminRole = 'admin' | 'editor';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  title: string;
}

export interface PageSEO {
  route: string;
  label: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  ogImage?: string;
}

export interface ThemeColors {
  primary: string;
  primaryLight: string;
  accent: string;
  accentDark: string;
  surface: string;
}

export interface SiteSettings {
  isDemo?: boolean;
  name: LocalizedText;
  shortName: string;
  motto: LocalizedText;
  foundedYear: number;
  logoUrl: string;
  colors: ThemeColors;
  contact: {
    address: LocalizedText;
    poBox: string;
    phone: string;
    admissionsPhone: string;
    email: string;
    admissionsEmail: string;
    hours: LocalizedText;
    coordinates: { lat: number; lng: number };
  };
  social: {
    linkedin: string;
    twitter: string;
    youtube: string;
    facebook: string;
  };
  seo: PageSEO[];
}

export type AlertSeverity = 'info' | 'important' | 'urgence';

export interface AlertItem {
  id: string;
  severity: AlertSeverity;
  active: boolean;
  showPopup: boolean;
  startDate: string;
  endDate: string;
  title: LocalizedText;
  message: LocalizedText;
  ctaLabel?: LocalizedText;
  ctaLink?: string;
}

export type HomeBlockId =
  | 'hero'
  | 'keyFigures'
  | 'featuredNews'
  | 'faculties'
  | 'agenda'
  | 'testimonials'
  | 'admissionsBanner'
  | 'contactCta';

export interface KeyFigure {
  id: string;
  value: string;
  label: LocalizedText;
  context: LocalizedText;
}

export interface Testimonial {
  id: string;
  quote: LocalizedText;
  author: string;
  role: LocalizedText;
  cohort: string;
  imageUrl?: string;
}

export interface HomeContent {
  blockOrder: HomeBlockId[];
  hiddenBlocks: HomeBlockId[];
  hero: {
    eyebrow: LocalizedText;
    title: LocalizedText;
    subtitle: LocalizedText;
    imageUrl: string;
    imageAlt: LocalizedText;
    primaryCtaLabel: LocalizedText;
    primaryCtaLink: string;
    secondaryCtaLabel: LocalizedText;
    secondaryCtaLink: string;
  };
  keyFiguresHeading: LocalizedText;
  keyFigures: KeyFigure[];
  featuredNewsHeading: LocalizedText;
  featuredNewsIntro: LocalizedText;
  facultiesHeading: LocalizedText;
  facultiesIntro: LocalizedText;
  agendaHeading: LocalizedText;
  agendaIntro: LocalizedText;
  testimonialsHeading: LocalizedText;
  testimonials: Testimonial[];
  admissionsBlock: {
    eyebrow: LocalizedText;
    title: LocalizedText;
    description: LocalizedText;
    ctaLabel: LocalizedText;
    ctaLink: string;
    imageUrl: string;
    imageAlt: LocalizedText;
  };
  contactCta: {
    title: LocalizedText;
    description: LocalizedText;
    buttonLabel: LocalizedText;
    buttonLink: string;
  };
}

export interface TimelineEvent {
  id: string;
  year: string;
  decade: string;
  title: LocalizedText;
  summary: LocalizedText;
  details: LocalizedText;
  imageUrl?: string;
  imageCaption?: LocalizedText;
}

export interface GovernanceMember {
  id: string;
  name: string;
  role: LocalizedText;
  department: LocalizedText;
  bio: LocalizedText;
  email: string;
  imageUrl?: string;
}

export interface AboutContent {
  heroTitle: LocalizedText;
  heroSubtitle: LocalizedText;
  heroImageUrl: string;
  rector: {
    name: string;
    title: LocalizedText;
    quote: LocalizedText;
    messageParagraphs: LocalizedText[];
    imageUrl: string;
  };
  missionTitle: LocalizedText;
  missionStatement: LocalizedText;
  values: {
    id: string;
    title: LocalizedText;
    description: LocalizedText;
  }[];
  timelineIntro: LocalizedText;
  timeline: TimelineEvent[];
  governanceIntro: LocalizedText;
  governance: GovernanceMember[];
}

export type ProgramLevel = 'Licence' | 'Master' | 'Doctorat' | 'Ingénieur';

export interface Faculty {
  id: string;
  code: string;
  name: LocalizedText;
  dean: string;
  description: LocalizedText;
  building: LocalizedText;
  email: string;
  imageUrl: string;
}

export interface Program {
  id: string;
  slug: string;
  facultyId: string;
  level: ProgramLevel;
  title: LocalizedText;
  duration: LocalizedText;
  language: LocalizedText;
  credits: string;
  tuitionYearlyFcfa: number;
  summary: LocalizedText;
  objectives: LocalizedText;
  prerequisites: LocalizedText;
  curriculum: LocalizedText[];
  careers: LocalizedText[];
  coordinator: string;
  imageUrl: string;
}

export interface AdmissionStep {
  id: string;
  stepNumber: string;
  title: LocalizedText;
  description: LocalizedText;
  period: LocalizedText;
}

export interface TuitionRow {
  id: string;
  cycle: LocalizedText;
  nationalFcfa: string;
  internationalFcfa: string;
  registrationFcfa: string;
}

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export interface AdmissionsContent {
  heroTitle: LocalizedText;
  heroSubtitle: LocalizedText;
  heroImageUrl: string;
  sessionLabel: LocalizedText;
  steps: AdmissionStep[];
  calendar: {
    id: string;
    date: LocalizedText;
    milestone: LocalizedText;
    note: LocalizedText;
  }[];
  tuitionIntro: LocalizedText;
  tuitionRows: TuitionRow[];
  scholarshipNote: LocalizedText;
  faqs: FaqItem[];
}

export interface ResearchLab {
  id: string;
  acronym: string;
  name: LocalizedText;
  director: string;
  facultyId: string;
  focus: LocalizedText;
  publicationsCount: number;
  imageUrl: string;
}

export interface StudentClub {
  id: string;
  name: LocalizedText;
  category: LocalizedText;
  membersCount: number;
  description: LocalizedText;
}

export interface GalleryItem {
  id: string;
  title: LocalizedText;
  caption: LocalizedText;
  category: LocalizedText;
  imageUrl: string;
}

export interface ResearchCampusContent {
  heroTitle: LocalizedText;
  heroSubtitle: LocalizedText;
  heroImageUrl: string;
  researchIntro: LocalizedText;
  labs: ResearchLab[];
  campusIntro: LocalizedText;
  campusHighlights: {
    id: string;
    title: LocalizedText;
    metric: string;
    description: LocalizedText;
  }[];
  clubs: StudentClub[];
  gallery: GalleryItem[];
}

export type PublicationTemplate =
  | 'news'
  | 'event'
  | 'communique'
  | 'call'
  | 'results';

export type PublicationStatus = 'draft' | 'scheduled' | 'published' | 'archived';

export interface Publication {
  id: string;
  slug: string;
  template: PublicationTemplate;
  status: PublicationStatus;
  featured: boolean;
  publishedAt: string;
  scheduledFor?: string;
  author: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  imageUrl: string;
  imageAlt: LocalizedText;
  // Template-specific structured metadata
  eventMeta?: {
    startDate: string;
    endDate?: string;
    time: string;
    location: LocalizedText;
    organizer: LocalizedText;
    registrationUrl?: string;
  };
  communiqueMeta?: {
    referenceNumber: string;
    signatory: string;
    signatoryTitle: LocalizedText;
    effectiveDate: string;
  };
  callMeta?: {
    deadline: string;
    targetAudience: LocalizedText;
    fundingOrSlots: LocalizedText;
    submissionEmail: string;
  };
  resultsMeta?: {
    session: LocalizedText;
    facultyName: LocalizedText;
    totalAdmitted: number;
    entries: { candidateCode: string; candidateName: string; program: string; mention: string }[];
  };
}

export interface MediaItem {
  id: string;
  url: string;
  filename: string;
  alt: LocalizedText;
  uploadedAt: string;
  dimensions?: string;
  path?: string;
  mime?: string;
  sizeBytes?: number;
  width?: number;
  height?: number;
}

export interface LegalContent {
  mentionsTitle: LocalizedText;
  mentionsBody: LocalizedText;
  privacyTitle: LocalizedText;
  privacyBody: LocalizedText;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  source: 'contact' | 'admissions';
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  programInterest?: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export type ContactSubmissionPayload = Omit<ContactMessage, 'id' | 'createdAt' | 'read'> & {
  turnstileToken?: string;
  honeypot?: string;
};

export interface SiteData {
  version: number;
  settings: SiteSettings;
  alerts: AlertItem[];
  home: HomeContent;
  about: AboutContent;
  faculties: Faculty[];
  programs: Program[];
  admissions: AdmissionsContent;
  researchCampus: ResearchCampusContent;
  publications: Publication[];
  media: MediaItem[];
  legal: LegalContent;
  messages: ContactMessage[];
}
