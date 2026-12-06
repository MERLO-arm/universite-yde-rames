import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSEO } from '../hooks/usePageSEO';
import { SafeImage } from '../components/common/SafeImage';
import type { GalleryItem } from '../types/cms';

export default function ResearchCampusPage() {
  const { data, t, lang } = useSite();
  const { researchCampus } = data;
  usePageSEO({ route: '/recherche-vie-etudiante' });

  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastGalleryTriggerRef = useRef<HTMLButtonElement | null>(null);

  const closeLightbox = () => {
    setLightboxItem(null);
    lastGalleryTriggerRef.current?.focus();
  };

  useEffect(() => {
    if (!lightboxItem) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLightbox();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem]);

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-[var(--color-primary)] text-white">
        <div className="absolute inset-0 opacity-35">
          <SafeImage
            src={researchCampus.heroImageUrl}
            alt={t(researchCampus.heroTitle)}
            priority
            className="w-full h-full object-cover"
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,29,58,0.62) 0%, rgba(11,29,58,0.92) 100%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent)]">
            {lang === 'fr' ? 'Recherche scientifique & Vie étudiante' : 'Research & Campus Life'}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-3 max-w-3xl leading-tight headline-balance">
            {t(researchCampus.heroTitle)}
          </h1>
          <p className="text-white/80 text-base sm:text-lg max-w-2xl mt-4 leading-relaxed">
            {t(researchCampus.heroSubtitle)}
          </p>
        </div>
      </section>

      {/* Research Labs */}
      <section id="laboratoires" className="py-20 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl pb-8 border-b border-stone-300">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent-dark)]">
              {lang === 'fr' ? 'Pôle Recherche' : 'Research Centers'}
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] mt-2">
              {lang === 'fr' ? 'Nos laboratoires accrédités' : 'Accredited Research Laboratories'}
            </h2>
            <p className="text-stone-600 mt-3 text-sm sm:text-base leading-relaxed">
              {t(researchCampus.researchIntro)}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            {researchCampus.labs.map((lab) => (
              <article
                key={lab.id}
                className="bg-white border border-stone-200 flex flex-col overflow-hidden"
              >
                <div className="aspect-[16/9] bg-stone-200 overflow-hidden">
                  <SafeImage
                    src={lab.imageUrl}
                    alt={t(lab.name)}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span className="font-mono-tabular font-semibold text-[var(--color-accent-dark)]">
                        {lab.acronym}
                      </span>
                      <span className="font-mono-tabular">
                        {lab.publicationsCount} {lang === 'fr' ? 'publications' : 'publications'}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[var(--color-primary)] mt-2">
                      {t(lab.name)}
                    </h3>
                    <p className="text-sm text-stone-600 leading-relaxed mt-3">
                      {t(lab.focus)}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-stone-200 text-xs text-stone-600">
                    {lang === 'fr' ? 'Direction :' : 'Director:'}{' '}
                    <span className="font-semibold text-[var(--color-primary)]">{lab.director}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Campus Infrastructure */}
      <section className="py-20 bg-[#EFECE4] border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)]">
              {lang === 'fr' ? 'Vivre sur la Colline de l’Observatoire' : 'Life on Observatory Hill'}
            </h2>
            <p className="text-stone-600 mt-3 text-sm sm:text-base leading-relaxed">
              {t(researchCampus.campusIntro)}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {researchCampus.campusHighlights.map((item) => (
              <div key={item.id} className="bg-[var(--color-surface)] border border-stone-200 p-7">
                <div className="font-serif text-2xl font-semibold text-[var(--color-accent-dark)] tabular-nums">
                  {item.metric}
                </div>
                <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)] mt-2">
                  {t(item.title)}
                </h3>
                <p className="text-sm text-stone-600 mt-3 leading-relaxed">
                  {t(item.description)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Student Clubs */}
      <section id="clubs" className="py-20 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] pb-6 border-b border-stone-300">
            {lang === 'fr' ? 'Associations & Clubs étudiants' : 'Student Clubs & Societies'}
          </h2>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {researchCampus.clubs.map((club) => (
              <div
                key={club.id}
                className="bg-white border border-stone-200 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="font-semibold text-[var(--color-accent-dark)]">
                      {t(club.category)}
                    </span>
                    <span className="font-mono-tabular">
                      {club.membersCount} {lang === 'fr' ? 'membres' : 'members'}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[var(--color-primary)] mt-2.5">
                    {t(club.name)}
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed mt-2.5">
                    {t(club.description)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Photo Gallery with Lightbox */}
      <section id="galerie" className="py-20 bg-[#EFECE4] border-t border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] pb-6 border-b border-stone-300">
            {lang === 'fr' ? 'Galerie du campus' : 'Campus Photography'}
          </h2>
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {researchCampus.gallery.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  lastGalleryTriggerRef.current = e.currentTarget;
                  setLightboxItem(item);
                }}
                className="group text-left bg-[var(--color-surface)] border border-stone-200 overflow-hidden cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-stone-200">
                  <SafeImage
                    src={item.imageUrl}
                    alt={t(item.title)}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <div className="text-xs text-[var(--color-accent-dark)] font-medium">
                    {t(item.category)}
                  </div>
                  <div className="font-serif text-base font-semibold text-[var(--color-primary)] mt-1">
                    {t(item.title)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t(lightboxItem.title)}
          onClick={closeLightbox}
          className="fixed inset-0 z-50 bg-black/85 p-4 sm:p-8 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-[var(--color-primary)] text-white border border-white/15 overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/15">
              <div>
                <span className="text-xs text-[var(--color-accent)]">{t(lightboxItem.category)}</span>
                <h3 className="font-serif text-lg font-semibold">{t(lightboxItem.title)}</h3>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeLightbox}
                aria-label={lang === 'fr' ? 'Fermer l’aperçu' : 'Close preview'}
                className="p-1.5 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[16/10] bg-black">
              <SafeImage
                src={lightboxItem.imageUrl}
                alt={t(lightboxItem.title)}
                className="w-full h-full object-contain"
              />
            </div>
            <p className="px-5 py-4 text-sm text-white/80 font-serif italic">
              {t(lightboxItem.caption)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
