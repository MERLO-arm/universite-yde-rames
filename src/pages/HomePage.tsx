import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useSite } from '../context/SiteContext';
import { usePageSEO } from '../hooks/usePageSEO';
import { UI_STRINGS } from '../data/uiStrings';
import { SafeImage } from '../components/common/SafeImage';
import { isPublicationPubliclyVisible } from '../utils/publicationVisibility';
import type { HomeBlockId } from '../types/cms';

export default function HomePage() {
  const { data, t, lang } = useSite();
  usePageSEO({ route: '/' });

  const { home, faculties, publications } = data;

  const publishedItems = publications.filter((p) => isPublicationPubliclyVisible(p));
  const featuredStories = publishedItems
    .filter((p) => p.featured || p.template === 'news')
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);

  const upcomingEvents = publishedItems
    .filter((p) => p.template === 'event' || p.template === 'call' || p.template === 'communique')
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 4);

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

  const renderBlock = (blockId: HomeBlockId) => {
    if (home.hiddenBlocks.includes(blockId)) return null;

    switch (blockId) {
      case 'hero':
        return (
          <section
            key="hero"
            className="relative min-h-[84vh] lg:min-h-[88vh] flex items-end bg-[var(--color-primary)] text-white overflow-hidden"
          >
            <div className="absolute inset-0">
              <SafeImage
                src={home.hero.imageUrl}
                alt={t(home.hero.imageAlt)}
                priority
                className="w-full h-full object-cover"
              />
              {/* Measured contrast scrim */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(11,29,58,0.35) 0%, rgba(11,29,58,0.58) 52%, rgba(11,29,58,0.92) 100%)',
                }}
              />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-16 lg:pb-24">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-3xl"
              >
                <p className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-[var(--color-accent)]">
                  {t(home.hero.eyebrow)}
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-white mt-4 headline-balance">
                  {t(home.hero.title)}
                </h1>
                <p className="text-base sm:text-lg text-white/85 leading-relaxed mt-6 max-w-2xl">
                  {t(home.hero.subtitle)}
                </p>
                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <Link
                    to={home.hero.primaryCtaLink}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold bg-[var(--color-accent)] text-[var(--color-primary)] hover:bg-[#cca65d] transition-colors whitespace-nowrap"
                  >
                    <span>{t(home.hero.primaryCtaLabel)}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={home.hero.secondaryCtaLink}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold border border-white/50 text-white hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    <span>{t(home.hero.secondaryCtaLabel)}</span>
                  </Link>
                </div>
              </motion.div>
            </div>
          </section>
        );

      case 'keyFigures':
        return (
          <section
            key="keyFigures"
            aria-labelledby="key-figures-heading"
            className="bg-[var(--color-primary)] text-[#F8F6F1] border-t border-white/15"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
              <h2 id="key-figures-heading" className="sr-only">
                {t(home.keyFiguresHeading)}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
                {home.keyFigures.map((item) => (
                  <div
                    key={item.id}
                    className="border-t border-white/20 pt-5 flex flex-col justify-between"
                  >
                    <div className="font-serif text-4xl lg:text-[42px] font-semibold text-[var(--color-accent)] tabular-nums leading-none">
                      {item.value}
                    </div>
                    <div className="text-base font-semibold text-white mt-3">
                      {t(item.label)}
                    </div>
                    <p className="text-xs text-white/70 mt-1.5 leading-relaxed">
                      {t(item.context)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'featuredNews':
        return (
          <section
            key="featuredNews"
            aria-labelledby="featured-news-heading"
            className="py-20 lg:py-24 bg-[var(--color-surface)]"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-stone-300/80">
                <div>
                  <h2
                    id="featured-news-heading"
                    className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] headline-balance"
                  >
                    {t(home.featuredNewsHeading)}
                  </h2>
                  <p className="text-stone-600 mt-2 max-w-2xl text-sm sm:text-base">
                    {t(home.featuredNewsIntro)}
                  </p>
                </div>
                <Link
                  to="/actualites"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent-dark)] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t(UI_STRINGS.common.viewAll)}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {featuredStories.length > 0 && (
                <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                  {/* Lead Story (Salience Tier 1) */}
                  <article className="lg:col-span-7 flex flex-col group">
                    <Link
                      to={`/actualites/${featuredStories[0].slug}`}
                      className="block aspect-[16/10] overflow-hidden bg-stone-200"
                    >
                      <SafeImage
                        src={featuredStories[0].imageUrl}
                        alt={t(featuredStories[0].imageAlt)}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </Link>
                    <div className="pt-5 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 text-xs text-stone-500">
                        <span className="font-semibold text-[var(--color-accent-dark)]">
                          {UI_STRINGS.templates[featuredStories[0].template][lang]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={featuredStories[0].publishedAt}>
                          {formatDate(featuredStories[0].publishedAt)}
                        </time>
                      </div>
                      <h3 className="font-serif text-2xl lg:text-3xl font-semibold text-[var(--color-primary)] mt-2.5 leading-snug group-hover:text-[var(--color-primary-light)]">
                        <Link to={`/actualites/${featuredStories[0].slug}`}>
                          {t(featuredStories[0].title)}
                        </Link>
                      </h3>
                      <p className="text-stone-600 text-sm sm:text-base leading-relaxed mt-3">
                        {t(featuredStories[0].excerpt)}
                      </p>
                    </div>
                  </article>

                  {/* Secondary Stories (Salience Tier 2) */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-8 lg:border-l lg:border-stone-200 lg:pl-10">
                    {featuredStories.slice(1, 3).map((story) => (
                      <article key={story.id} className="group flex flex-col sm:flex-row lg:flex-col gap-5 pb-8 last:pb-0 border-b last:border-b-0 border-stone-200">
                        <Link
                          to={`/actualites/${story.slug}`}
                          className="block sm:w-44 lg:w-full aspect-[16/10] overflow-hidden bg-stone-200 shrink-0"
                        >
                          <SafeImage
                            src={story.imageUrl}
                            alt={t(story.imageAlt)}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          />
                        </Link>
                        <div>
                          <div className="flex items-center gap-2 text-xs text-stone-500">
                            <span className="font-semibold text-[var(--color-accent-dark)]">
                              {UI_STRINGS.templates[story.template][lang]}
                            </span>
                            <span aria-hidden="true">·</span>
                            <time dateTime={story.publishedAt}>{formatDate(story.publishedAt)}</time>
                          </div>
                          <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)] mt-2 leading-snug group-hover:text-[var(--color-primary-light)]">
                            <Link to={`/actualites/${story.slug}`}>{t(story.title)}</Link>
                          </h3>
                          <p className="text-sm text-stone-600 leading-relaxed mt-2 line-clamp-2">
                            {t(story.excerpt)}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        );

      case 'faculties':
        return (
          <section
            key="faculties"
            aria-labelledby="faculties-heading"
            className="py-20 lg:py-24 bg-[#EFECE4] border-y border-stone-200/90"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-stone-300">
                <div>
                  <h2
                    id="faculties-heading"
                    className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] headline-balance"
                  >
                    {t(home.facultiesHeading)}
                  </h2>
                  <p className="text-stone-600 mt-2 max-w-2xl text-sm sm:text-base">
                    {t(home.facultiesIntro)}
                  </p>
                </div>
                <Link
                  to="/formations"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent-dark)] whitespace-nowrap shrink-0"
                >
                  <span>{t(UI_STRINGS.megaMenu.allPrograms)}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {faculties.map((fac) => {
                  const programCount = data.programs.filter((p) => p.facultyId === fac.id).length;
                  return (
                    <Link
                      key={fac.id}
                      to={`/formations?faculty=${fac.id}`}
                      className="group bg-[var(--color-surface)] border border-stone-200 p-7 flex flex-col justify-between hover:border-[var(--color-accent)] transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-stone-500">
                          <span className="font-mono-tabular font-medium text-[var(--color-accent-dark)]">
                            {fac.code}
                          </span>
                          <span>
                            {programCount} {lang === 'fr' ? 'parcours' : 'programs'}
                          </span>
                        </div>
                        <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)] mt-3 leading-snug group-hover:text-[var(--color-accent-dark)] transition-colors">
                          {t(fac.name)}
                        </h3>
                        <p className="text-sm text-stone-600 leading-relaxed mt-3">
                          {t(fac.description)}
                        </p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-stone-200 flex items-center justify-between text-xs text-stone-600">
                        <span>{fac.dean}</span>
                        <ArrowRight className="w-4 h-4 text-[var(--color-primary)] group-hover:translate-x-1 transition-transform" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case 'agenda':
        return (
          <section
            key="agenda"
            aria-labelledby="agenda-heading"
            className="py-20 lg:py-24 bg-[var(--color-surface)]"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-4">
                  <h2
                    id="agenda-heading"
                    className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] headline-balance"
                  >
                    {t(home.agendaHeading)}
                  </h2>
                  <p className="text-stone-600 mt-3 text-sm sm:text-base leading-relaxed">
                    {t(home.agendaIntro)}
                  </p>
                  <Link
                    to="/actualites"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent-dark)] mt-6"
                  >
                    <span>{lang === 'fr' ? 'Toutes les publications' : 'All publications'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="lg:col-span-8 divide-y divide-stone-200 border-y border-stone-200">
                  {upcomingEvents.map((item) => {
                    const displayDate = item.eventMeta?.startDate || item.callMeta?.deadline || item.publishedAt;
                    return (
                      <Link
                        key={item.id}
                        to={`/actualites/${item.slug}`}
                        className="group py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-100/60 px-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                            <span className="font-semibold text-[var(--color-accent-dark)]">
                              {UI_STRINGS.templates[item.template][lang]}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-mono-tabular">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatDate(displayDate)}
                            </span>
                            {item.eventMeta?.location && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 truncate">
                                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                                  {t(item.eventMeta.location)}
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[var(--color-primary)] mt-1.5 group-hover:text-[var(--color-accent-dark)] transition-colors">
                            {t(item.title)}
                          </h3>
                        </div>
                        <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-[var(--color-primary)] shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        );

      case 'testimonials':
        return (
          <section
            key="testimonials"
            aria-labelledby="testimonials-heading"
            className="py-20 lg:py-24 bg-[#EFECE4] border-t border-stone-200"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2
                id="testimonials-heading"
                className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] pb-8 border-b border-stone-300"
              >
                {t(home.testimonialsHeading)}
              </h2>
              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
                {home.testimonials.map((item) => (
                  <figure
                    key={item.id}
                    className="bg-[var(--color-surface)] border border-stone-200 p-7 flex flex-col justify-between"
                  >
                    <blockquote className="font-serif italic text-base sm:text-lg text-[var(--color-ink)] leading-relaxed">
                      « {t(item.quote)} »
                    </blockquote>
                    <figcaption className="mt-6 pt-5 border-t border-stone-200">
                      <div className="text-sm font-semibold text-[var(--color-primary)]">
                        {item.author}
                      </div>
                      <div className="text-xs text-stone-600 mt-0.5">{t(item.role)}</div>
                      <div className="text-xs text-[var(--color-accent-dark)] mt-1">
                        {item.cohort}
                      </div>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        );

      case 'admissionsBanner':
        return (
          <section
            key="admissionsBanner"
            className="bg-[var(--color-primary)] text-white"
          >
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 px-6 sm:px-10 lg:px-14 py-16 lg:py-24 flex flex-col justify-center">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent)]">
                  {t(home.admissionsBlock.eyebrow)}
                </p>
                <h2 className="font-serif text-3xl lg:text-4xl font-semibold leading-tight mt-3 headline-balance">
                  {t(home.admissionsBlock.title)}
                </h2>
                <p className="text-white/80 text-sm sm:text-base leading-relaxed mt-5 max-w-xl">
                  {t(home.admissionsBlock.description)}
                </p>
                <div className="mt-8">
                  <Link
                    to={home.admissionsBlock.ctaLink}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold bg-[var(--color-accent)] text-[var(--color-primary)] hover:bg-[#cca65d] transition-colors"
                  >
                    <span>{t(home.admissionsBlock.ctaLabel)}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6 min-h-[320px] lg:min-h-[440px]">
                <SafeImage
                  src={home.admissionsBlock.imageUrl}
                  alt={t(home.admissionsBlock.imageAlt)}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </section>
        );

      case 'contactCta':
        return (
          <section
            key="contactCta"
            className="py-20 bg-[var(--color-surface)] border-t border-stone-200"
          >
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] headline-balance">
                {t(home.contactCta.title)}
              </h2>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed mt-4 max-w-2xl mx-auto">
                {t(home.contactCta.description)}
              </p>
              <div className="mt-8">
                <Link
                  to={home.contactCta.buttonLink}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] transition-colors"
                >
                  <span>{t(home.contactCta.buttonLabel)}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return <div>{home.blockOrder.map((blockId) => renderBlock(blockId))}</div>;
}
