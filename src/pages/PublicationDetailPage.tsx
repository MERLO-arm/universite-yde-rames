import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, FileCheck, Mail, MapPin, Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSEO } from '../hooks/usePageSEO';
import { UI_STRINGS } from '../data/uiStrings';
import { SafeImage } from '../components/common/SafeImage';
import { isPublicationPubliclyVisible } from '../utils/publicationVisibility';
import { sanitizeEmail } from '../utils/sanitizeUrl';

export default function PublicationDetailPage() {
  const { slug } = useParams();
  const { data, t, lang } = useSite();
  const [candidateFilter, setCandidateFilter] = useState('');

  const pub = data.publications.find(
    (p) => p.slug === slug && isPublicationPubliclyVisible(p)
  );

  usePageSEO({
    route: '/actualites',
    title: pub ? t(pub.title) : undefined,
    description: pub ? t(pub.excerpt) : undefined,
    ogImage: pub?.imageUrl,
  });

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(dateStr));
    } catch {
      return dateStr;
    }
  };

  if (!pub) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[var(--color-primary)]">
          {lang === 'fr' ? 'Publication introuvable' : 'Publication Not Found'}
        </h1>
        <Link
          to="/actualites"
          className="inline-flex items-center gap-2 mt-6 text-sm font-semibold text-[var(--color-primary)] underline underline-offset-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t(UI_STRINGS.common.backToList)}</span>
        </Link>
      </div>
    );
  }

  const paragraphs = t(pub.body)
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  const filteredResults = pub.resultsMeta?.entries.filter((entry) => {
    const q = candidateFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      entry.candidateCode.toLowerCase().includes(q) ||
      entry.candidateName.toLowerCase().includes(q) ||
      entry.program.toLowerCase().includes(q)
    );
  });

  return (
    <article className="bg-[var(--color-surface)] py-12 lg:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/actualites"
          className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 hover:text-[var(--color-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t(UI_STRINGS.common.backToList)}</span>
        </Link>

        {/* Editorial Header */}
        <header className="mt-6 pb-8 border-b border-stone-300">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
            <span className="font-semibold uppercase tracking-wider text-[var(--color-accent-dark)]">
              {UI_STRINGS.templates[pub.template][lang]}
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={pub.publishedAt}>{formatDate(pub.publishedAt)}</time>
            <span aria-hidden="true">·</span>
            <span>{pub.author}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[var(--color-primary)] mt-3 leading-tight headline-balance">
            {t(pub.title)}
          </h1>
          <p className="text-base sm:text-lg text-stone-600 mt-4 leading-relaxed">
            {t(pub.excerpt)}
          </p>
        </header>

        {/* Template-Specific Structured Metadata Card */}
        {pub.template === 'communique' && pub.communiqueMeta && (
          <div className="mt-8 bg-white border border-stone-300 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-xs text-stone-500 uppercase tracking-wider">
                {lang === 'fr' ? 'Référence officielle' : 'Official Reference'}
              </div>
              <div className="font-mono-tabular font-semibold text-[var(--color-primary)] mt-1">
                {pub.communiqueMeta.referenceNumber}
              </div>
            </div>
            <div>
              <div className="text-xs text-stone-500 uppercase tracking-wider">
                {lang === 'fr' ? 'Date d’effet' : 'Effective Date'}
              </div>
              <div className="font-medium text-stone-800 mt-1">
                {formatDate(pub.communiqueMeta.effectiveDate)}
              </div>
            </div>
            <div>
              <div className="text-xs text-stone-500 uppercase tracking-wider">
                {lang === 'fr' ? 'Autorité signataire' : 'Signatory'}
              </div>
              <div className="font-medium text-stone-800 mt-1">
                {pub.communiqueMeta.signatory} · {t(pub.communiqueMeta.signatoryTitle)}
              </div>
            </div>
          </div>
        )}

        {pub.template === 'event' && pub.eventMeta && (
          <div className="mt-8 bg-white border border-stone-300 p-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div className="flex items-start gap-3">
              <Calendar className="w-4 h-4 text-[var(--color-accent-dark)] mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-stone-500 uppercase tracking-wider">
                  {lang === 'fr' ? 'Dates' : 'Dates'}
                </div>
                <div className="font-medium text-[var(--color-primary)] mt-0.5">
                  {formatDate(pub.eventMeta.startDate)}
                  {pub.eventMeta.endDate ? ` — ${formatDate(pub.eventMeta.endDate)}` : ''}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[var(--color-accent-dark)] mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-stone-500 uppercase tracking-wider">
                  {lang === 'fr' ? 'Horaires' : 'Hours'}
                </div>
                <div className="font-medium text-stone-800 mt-0.5">{pub.eventMeta.time}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[var(--color-accent-dark)] mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-stone-500 uppercase tracking-wider">
                  {lang === 'fr' ? 'Lieu' : 'Venue'}
                </div>
                <div className="font-medium text-stone-800 mt-0.5">{t(pub.eventMeta.location)}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FileCheck className="w-4 h-4 text-[var(--color-accent-dark)] mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-stone-500 uppercase tracking-wider">
                  {lang === 'fr' ? 'Organisateur' : 'Organizer'}
                </div>
                <div className="font-medium text-stone-800 mt-0.5">{t(pub.eventMeta.organizer)}</div>
              </div>
            </div>
          </div>
        )}

        {pub.template === 'call' && pub.callMeta && (
          <div className="mt-8 bg-white border border-stone-300 p-6 space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-stone-500 uppercase tracking-wider">
                  {lang === 'fr' ? 'Date limite de dépôt' : 'Submission Deadline'}
                </div>
                <div className="font-mono-tabular text-base font-semibold text-[#991B1B] mt-1">
                  {formatDate(pub.callMeta.deadline)}
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-500 uppercase tracking-wider">
                  {lang === 'fr' ? 'Dotation / Places' : 'Funding / Slots'}
                </div>
                <div className="font-medium text-[var(--color-primary)] mt-1">
                  {t(pub.callMeta.fundingOrSlots)}
                </div>
              </div>
            </div>
            <div className="pt-3 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-stone-500 uppercase tracking-wider">
                  {lang === 'fr' ? 'Public cible' : 'Eligibility'}
                </div>
                <div className="text-stone-800 mt-1">{t(pub.callMeta.targetAudience)}</div>
              </div>
              <div>
                <div className="text-xs text-stone-500 uppercase tracking-wider">
                  {lang === 'fr' ? 'Transmission des dossiers' : 'Submission Email'}
                </div>
                {(() => {
                  const safeSubmissionEmail = sanitizeEmail(pub.callMeta.submissionEmail);
                  return safeSubmissionEmail ? (
                    <a
                      href={`mailto:${safeSubmissionEmail}`}
                      className="inline-flex items-center gap-1.5 text-[var(--color-primary)] font-medium hover:underline mt-1"
                    >
                      <Mail className="w-3.5 h-3.5 text-[var(--color-accent-dark)]" />
                      <span>{safeSubmissionEmail}</span>
                    </a>
                  ) : (
                    <span className="text-stone-600 mt-1 block">{pub.callMeta.submissionEmail}</span>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* Feature Image */}
        {pub.imageUrl && (
          <figure className="mt-8">
            <div className="aspect-[16/9] overflow-hidden bg-stone-200 border border-stone-200">
              <SafeImage
                src={pub.imageUrl}
                alt={t(pub.imageAlt)}
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="text-xs font-serif italic text-stone-500 mt-2">
              {t(pub.imageAlt)}
            </figcaption>
          </figure>
        )}

        {/* Body Copy */}
        <div className="mt-10 max-w-prose space-y-5 text-base text-stone-800 leading-[1.85]">
          {paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {/* Official Results Table for Results Template */}
        {pub.template === 'results' && pub.resultsMeta && (
          <div className="mt-12 bg-white border border-stone-300 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-dark)]">
                  {t(pub.resultsMeta.session)}
                </div>
                <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)] mt-1">
                  {t(pub.resultsMeta.facultyName)}
                </h2>
              </div>
              <div className="relative sm:w-64">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={candidateFilter}
                  onChange={(e) => setCandidateFilter(e.target.value)}
                  placeholder={lang === 'fr' ? 'Matricule ou nom...' : 'Code or name...'}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[var(--color-surface)] border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-stone-300 text-xs uppercase tracking-wider text-stone-500">
                    <th className="py-3 pr-4 font-semibold">Code</th>
                    <th className="py-3 px-4 font-semibold">
                      {lang === 'fr' ? 'Candidat' : 'Candidate'}
                    </th>
                    <th className="py-3 px-4 font-semibold">
                      {lang === 'fr' ? 'Parcours' : 'Program'}
                    </th>
                    <th className="py-3 pl-4 font-semibold text-right">
                      {lang === 'fr' ? 'Décision / Mention' : 'Decision'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {(filteredResults || []).map((entry) => (
                    <tr key={entry.candidateCode}>
                      <td className="py-3 pr-4 font-mono-tabular text-xs font-semibold text-[var(--color-primary)]">
                        {entry.candidateCode}
                      </td>
                      <td className="py-3 px-4 font-medium text-stone-800">
                        {entry.candidateName}
                      </td>
                      <td className="py-3 px-4 text-stone-600">{entry.program}</td>
                      <td className="py-3 pl-4 text-right text-xs font-medium text-[var(--color-accent-dark)]">
                        {entry.mention}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Communiqué Signature Block */}
        {pub.template === 'communique' && pub.communiqueMeta && (
          <div className="mt-12 pt-6 border-t border-stone-300 flex justify-end">
            <div className="text-right">
              <div className="text-xs text-stone-500">
                Yaoundé, {formatDate(pub.communiqueMeta.effectiveDate)}
              </div>
              <div className="font-serif text-lg font-semibold text-[var(--color-primary)] mt-1">
                {t(pub.communiqueMeta.signatoryTitle)}
              </div>
              <div className="text-sm text-stone-700 mt-0.5">{pub.communiqueMeta.signatory}</div>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
