import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSEO } from '../hooks/usePageSEO';
import { UI_STRINGS } from '../data/uiStrings';
import { SafeImage } from '../components/common/SafeImage';
import { isPublicationPubliclyVisible } from '../utils/publicationVisibility';
import type { PublicationTemplate } from '../types/cms';

const TEMPLATES: Array<'ALL' | PublicationTemplate> = [
  'ALL',
  'news',
  'event',
  'communique',
  'call',
  'results',
];

const PAGE_SIZE = 6;

export default function NewsPage() {
  const { data, t, lang } = useSite();
  usePageSEO({ route: '/actualites' });

  const [selectedTemplate, setSelectedTemplate] = useState<'ALL' | PublicationTemplate>('ALL');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const published = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.publications
      .filter((pub) => isPublicationPubliclyVisible(pub))
      .filter((pub) => (selectedTemplate === 'ALL' ? true : pub.template === selectedTemplate))
      .filter((pub) => {
        if (!q) return true;
        const hay = `${pub.title.fr} ${pub.title.en} ${pub.excerpt.fr} ${pub.excerpt.en} ${pub.author}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }, [data.publications, selectedTemplate, query]);

  const totalPages = Math.max(1, Math.ceil(published.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = published.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const formatDate = (dateStr: string) => {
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

  return (
    <div>
      {/* Header */}
      <section className="bg-[var(--color-primary)] text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent)]">
            {lang === 'fr' ? 'Salle de presse & Publications officielles' : 'Newsroom & Official Notices'}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-3 max-w-3xl headline-balance">
            {lang === 'fr' ? 'Actualités, Événements & Communiqués' : 'News, Events & Official Releases'}
          </h1>
          <p className="text-white/80 text-base sm:text-lg max-w-2xl mt-4 leading-relaxed">
            {lang === 'fr'
              ? 'Suivez la vie scientifique du campus, l’agenda des colloques, les communiqués du Rectorat, les appels à candidatures et les résultats officiels.'
              : 'Follow campus research, upcoming symposia, Rectorate communiqués, calls for applications, and official admission lists.'}
          </p>
        </div>
      </section>

      {/* Filters & Grid */}
      <section className="py-14 lg:py-20 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-stone-200">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFECE4] border border-stone-200">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => {
                    setSelectedTemplate(tpl);
                    setPage(1);
                  }}
                  className={`px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedTemplate === tpl
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'text-stone-700 hover:text-[var(--color-primary)]'
                  }`}
                >
                  {tpl === 'ALL' ? t(UI_STRINGS.common.all) : UI_STRINGS.templates[tpl][lang]}
                </button>
              ))}
            </div>

            <div className="relative sm:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={t(UI_STRINGS.common.searchPlaceholder)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>
          </div>

          {paginated.length === 0 ? (
            <div className="mt-10 py-16 text-center bg-white border border-stone-200">
              <p className="text-stone-600">{t(UI_STRINGS.common.noResults)}</p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {paginated.map((pub) => (
                <article
                  key={pub.id}
                  className="group bg-white border border-stone-200 flex flex-col overflow-hidden hover:border-[var(--color-accent)] transition-colors"
                >
                  <Link
                    to={`/actualites/${pub.slug}`}
                    className="block aspect-[16/10] bg-stone-200 overflow-hidden"
                  >
                    <SafeImage
                      src={pub.imageUrl}
                      alt={t(pub.imageAlt)}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </Link>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                        <span className="font-semibold text-[var(--color-accent-dark)]">
                          {UI_STRINGS.templates[pub.template][lang]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={pub.publishedAt}>{formatDate(pub.publishedAt)}</time>
                      </div>
                      <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] mt-2.5 leading-snug group-hover:text-[var(--color-accent-dark)] transition-colors">
                        <Link to={`/actualites/${pub.slug}`}>{t(pub.title)}</Link>
                      </h2>
                      <p className="text-sm text-stone-600 leading-relaxed mt-3 line-clamp-3">
                        {t(pub.excerpt)}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-stone-200 flex items-center justify-between text-xs">
                      <span className="text-stone-500 truncate pr-2">
                        {pub.communiqueMeta?.referenceNumber ||
                          (pub.eventMeta?.startDate ? (
                            <span className="inline-flex items-center gap-1 font-mono-tabular">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatDate(pub.eventMeta.startDate)}
                            </span>
                          ) : (
                            pub.author
                          ))}
                      </span>
                      <Link
                        to={`/actualites/${pub.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] whitespace-nowrap"
                      >
                        <span>{t(UI_STRINGS.common.readMore)}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-12 pt-8 border-t border-stone-200 flex items-center justify-between"
            >
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 text-xs font-semibold border border-stone-300 bg-white text-[var(--color-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                {t(UI_STRINGS.common.previous)}
              </button>
              <span className="text-xs font-mono-tabular text-stone-600">
                Page {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-4 py-2 text-xs font-semibold border border-stone-300 bg-white text-[var(--color-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                {t(UI_STRINGS.common.next)}
              </button>
            </nav>
          )}
        </div>
      </section>
    </div>
  );
}
