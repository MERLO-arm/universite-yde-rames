import { useMemo, useState } from 'react';
import { Mail } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSEO } from '../hooks/usePageSEO';
import { SafeImage } from '../components/common/SafeImage';

export default function AboutPage() {
  const { data, t, lang } = useSite();
  const { about } = data;
  usePageSEO({ route: '/a-propos' });

  const decades = useMemo(() => {
    const unique = Array.from(new Set(about.timeline.map((item) => item.decade)));
    return unique;
  }, [about.timeline]);

  const [selectedDecade, setSelectedDecade] = useState<string>('ALL');

  const visibleTimeline = useMemo(
    () =>
      selectedDecade === 'ALL'
        ? about.timeline
        : about.timeline.filter((ev) => ev.decade === selectedDecade),
    [about.timeline, selectedDecade]
  );

  return (
    <div>
      {/* Editorial Hero */}
      <section className="relative bg-[var(--color-primary)] text-white">
        <div className="absolute inset-0 opacity-30">
          <SafeImage
            src={about.heroImageUrl}
            alt={t(about.heroTitle)}
            priority
            className="w-full h-full object-cover"
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,29,58,0.68) 0%, rgba(11,29,58,0.92) 100%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent)]">
            {lang === 'fr' ? 'À propos · Histoire & Gouvernance' : 'About · History & Governance'}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold max-w-3xl mt-3 leading-tight headline-balance">
            {t(about.heroTitle)}
          </h1>
          <p className="text-base sm:text-lg text-white/80 max-w-2xl mt-5 leading-relaxed">
            {t(about.heroSubtitle)}
          </p>
          {/* In-page editorial anchor links */}
          <div className="mt-8 flex flex-wrap gap-6 text-sm text-white/85 pt-6 border-t border-white/15">
            <a href="#recteur" className="hover:text-[var(--color-accent)] transition-colors">
              {lang === 'fr' ? 'Mot du Recteur' : 'Message from the Rector'}
            </a>
            <a href="#mission" className="hover:text-[var(--color-accent)] transition-colors">
              {lang === 'fr' ? 'Mission & Valeurs' : 'Mission & Values'}
            </a>
            <a href="#histoire" className="hover:text-[var(--color-accent)] transition-colors">
              {lang === 'fr' ? 'Frise historique' : 'Historical Timeline'}
            </a>
            <a href="#gouvernance" className="hover:text-[var(--color-accent)] transition-colors">
              {lang === 'fr' ? 'Gouvernance' : 'Governance'}
            </a>
          </div>
        </div>
      </section>

      {/* Mot du Recteur */}
      <section id="recteur" className="py-20 lg:py-24 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-4">
              <div className="aspect-[3/4] overflow-hidden bg-stone-200 border border-stone-200">
                <SafeImage
                  src={about.rector.imageUrl}
                  alt={about.rector.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-4">
                <div className="font-serif text-xl font-semibold text-[var(--color-primary)]">
                  {about.rector.name}
                </div>
                <div className="text-xs text-stone-600 mt-1">{t(about.rector.title)}</div>
              </div>
            </div>

            <div className="lg:col-span-8 max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent-dark)]">
                {lang === 'fr' ? 'Mot du Recteur' : 'Message from the Rector'}
              </p>
              <blockquote className="font-serif italic text-2xl sm:text-3xl text-[var(--color-primary)] leading-snug mt-4 py-6 border-y border-stone-300">
                « {t(about.rector.quote)} »
              </blockquote>
              <div className="mt-7 space-y-5 text-base text-stone-700 leading-[1.8]">
                {about.rector.messageParagraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[var(--color-primary)]'
                        : ''
                    }
                  >
                    {t(paragraph)}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Valeurs */}
      <section id="mission" className="py-20 lg:py-24 bg-[#EFECE4] border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)]">
              {t(about.missionTitle)}
            </h2>
            <p className="font-serif text-xl text-stone-800 leading-relaxed mt-5">
              {t(about.missionStatement)}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {about.values.map((val, idx) => (
              <div
                key={val.id}
                className="bg-[var(--color-surface)] border border-stone-200 p-6"
              >
                <div className="font-mono-tabular text-xs text-[var(--color-accent-dark)]">
                  0{idx + 1}.
                </div>
                <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)] mt-2">
                  {t(val.title)}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed mt-3">
                  {t(val.description)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vertical Historical Timeline (Meet Princeton / History structural inspiration) */}
      <section id="histoire" className="py-20 lg:py-28 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-stone-300">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent-dark)]">
                {lang === 'fr' ? 'Chronologie institutionnelle' : 'Institutional Chronology'}
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] mt-2">
                {lang === 'fr'
                  ? `Notre histoire depuis ${data.settings.foundedYear}`
                  : `Our History Since ${data.settings.foundedYear}`}
              </h2>
              <p className="text-stone-600 mt-3 text-sm sm:text-base leading-relaxed">
                {t(about.timelineIntro)}
              </p>
            </div>

            {/* Interactive Decade Filter Bar */}
            <div
              role="tablist"
              aria-label={lang === 'fr' ? 'Filtrer par décennie' : 'Filter by decade'}
              className="flex flex-wrap items-center gap-1 p-1 bg-[#EFECE4] border border-stone-200"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedDecade === 'ALL'}
                onClick={() => setSelectedDecade('ALL')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedDecade === 'ALL'
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'text-stone-700 hover:text-[var(--color-primary)]'
                }`}
              >
                {lang === 'fr' ? 'Toutes' : 'All eras'}
              </button>
              {decades.map((dec) => (
                <button
                  key={dec}
                  type="button"
                  role="tab"
                  aria-selected={selectedDecade === dec}
                  onClick={() => setSelectedDecade(dec)}
                  className={`px-3 py-1.5 text-xs font-mono-tabular transition-colors cursor-pointer whitespace-nowrap ${
                    selectedDecade === dec
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'text-stone-700 hover:text-[var(--color-primary)]'
                  }`}
                >
                  {dec}
                </button>
              ))}
            </div>
          </div>

          {/* Vertical Timeline Spine */}
          <div className="relative mt-14">
            {/* Continuous vertical hairline */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute left-[120px] lg:left-[160px] top-0 bottom-0 w-px bg-stone-300"
            />

            <ol className="space-y-14 lg:space-y-20">
              {visibleTimeline.map((event) => (
                <li
                  key={event.id}
                  className="relative grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-start"
                >
                  {/* Year column */}
                  <div className="md:col-span-2 lg:col-span-2 flex items-center gap-4 md:block">
                    <span className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] tabular-nums">
                      {event.year}
                    </span>
                    <div
                      aria-hidden="true"
                      className="hidden md:block absolute left-[114px] lg:left-[154px] top-3 w-3 h-3 rounded-full bg-[var(--color-accent)] border-2 border-[var(--color-surface)] ring-1 ring-[var(--color-primary)]/30"
                    />
                  </div>

                  {/* Narrative & Archival Media */}
                  <div className="md:col-span-10 lg:col-span-10 md:pl-8 grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-stone-200">
                    <div className={event.imageUrl ? 'lg:col-span-7' : 'lg:col-span-10'}>
                      <h3 className="font-serif text-2xl font-semibold text-[var(--color-primary)] leading-snug">
                        {t(event.title)}
                      </h3>
                      <p className="text-base font-medium text-stone-800 mt-3 leading-relaxed">
                        {t(event.summary)}
                      </p>
                      <p className="text-sm text-stone-600 mt-3 leading-[1.75]">
                        {t(event.details)}
                      </p>
                    </div>
                    {event.imageUrl && (
                      <figure className="lg:col-span-5">
                        <div className="aspect-[4/3] overflow-hidden bg-stone-200 border border-stone-200">
                          <SafeImage
                            src={event.imageUrl}
                            alt={t(event.title)}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {event.imageCaption && (
                          <figcaption className="text-xs font-serif italic text-stone-500 mt-2">
                            {t(event.imageCaption)}
                          </figcaption>
                        )}
                      </figure>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Gouvernance */}
      <section id="gouvernance" className="py-20 lg:py-24 bg-[#EFECE4] border-t border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl pb-8 border-b border-stone-300">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent-dark)]">
              {lang === 'fr' ? 'Direction & Instances' : 'Leadership & Boards'}
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] mt-2">
              {lang === 'fr' ? 'Gouvernance universitaire' : 'University Governance'}
            </h2>
            <p className="text-stone-600 mt-3 text-sm sm:text-base leading-relaxed">
              {t(about.governanceIntro)}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {about.governance.map((member) => (
              <div
                key={member.id}
                className="bg-[var(--color-surface)] border border-stone-200 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs text-[var(--color-accent-dark)] font-medium">
                    {t(member.department)}
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)] mt-1.5">
                    {member.name}
                  </h3>
                  <div className="text-sm font-medium text-stone-700 mt-0.5">
                    {t(member.role)}
                  </div>
                  <p className="text-sm text-stone-600 leading-relaxed mt-3">
                    {t(member.bio)}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-stone-200">
                  <a
                    href={`mailto:${member.email}`}
                    className="inline-flex items-center gap-2 text-xs text-stone-600 hover:text-[var(--color-primary)] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[var(--color-accent-dark)]" />
                    <span>{member.email}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
