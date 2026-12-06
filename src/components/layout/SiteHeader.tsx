import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Globe, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSite } from '../../context/SiteContext';
import { UI_STRINGS } from '../../data/uiStrings';
import { UniversityCrest } from '../common/UniversityCrest';

type MegaKey = 'about' | 'programs' | 'admissions' | 'research' | null;

/**
 * Prestigious institutional navigation bar:
 * - Single-row 3-zone desktop layout (Wordmark | 5 Nav Links | Primary Action + FR/EN toggle)
 * - Editorial full-width mega-menu on desktop (Harvard / Princeton structural cadence)
 * - Full-screen accessible overlay menu on mobile
 */
export function SiteHeader() {
  const { data, lang, setLang, t } = useSite();
  const location = useLocation();
  const [openMega, setOpenMega] = useState<MegaKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const navRefs = useRef<Array<HTMLElement | null>>([]);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null);

  // Close menus on route change
  useEffect(() => {
    setOpenMega(null);
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  // Close mega-menu or mobile dialog on Escape or outside click and restore focus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openMega) {
          setOpenMega(null);
          lastTriggerRef.current?.focus();
        }
        if (mobileOpen) {
          setMobileOpen(false);
          mobileTriggerRef.current?.focus();
        }
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMega(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [openMega, mobileOpen]);

  // Lock body scroll and move focus into mobile dialog when opened
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    if (mobileOpen) {
      mobileCloseRef.current?.focus();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const toggleMega = (key: MegaKey, triggerEl?: HTMLElement | null) => {
    if (triggerEl) lastTriggerRef.current = triggerEl;
    setOpenMega((prev) => (prev === key ? null : key));
  };

  const handleDesktopNavKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const total = 5;
      const nextIndex = e.key === 'ArrowRight' ? (index + 1) % total : (index - 1 + total) % total;
      navRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-[var(--color-surface)]/95 backdrop-blur-md border-b border-stone-200/90"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--color-primary)] focus:text-white text-sm"
      >
        {t(UI_STRINGS.nav.skipToContent)}
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[74px] flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Brand Wordmark (single line, no descriptor tags) */}
        <Link
          to="/"
          className="flex items-center gap-3 min-w-0 shrink-0 group"
          aria-label={t(data.settings.name)}
        >
          <UniversityCrest
            logoUrl={data.settings.logoUrl}
            shortName={data.settings.shortName}
            className="w-8 h-8 sm:w-9 sm:h-9"
          />
          <span className="font-serif text-base sm:text-lg lg:text-[19px] font-semibold tracking-tight text-[var(--color-primary)] whitespace-nowrap truncate max-w-[205px] sm:max-w-[300px] lg:max-w-none group-hover:text-[var(--color-primary-light)] transition-colors">
            {t(data.settings.name)}
          </span>
        </Link>

        {/* Zone 2: 5 Concise Single-Line Desktop Nav Links */}
        <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-7">
          <button
            ref={(el) => {
              navRefs.current[0] = el;
            }}
            type="button"
            onClick={(e) => toggleMega('about', e.currentTarget)}
            onKeyDown={(e) => handleDesktopNavKeyDown(0, e)}
            aria-expanded={openMega === 'about'}
            aria-controls="mega-menu-panel"
            className={`inline-flex items-center gap-1 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              isActive('/a-propos') || openMega === 'about'
                ? 'border-[var(--color-accent)] text-[var(--color-primary)]'
                : 'border-transparent text-stone-700 hover:text-[var(--color-primary)] hover:border-stone-300'
            }`}
          >
            <span>{t(UI_STRINGS.nav.about)}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                openMega === 'about' ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            ref={(el) => {
              navRefs.current[1] = el;
            }}
            type="button"
            onClick={(e) => toggleMega('programs', e.currentTarget)}
            onKeyDown={(e) => handleDesktopNavKeyDown(1, e)}
            aria-expanded={openMega === 'programs'}
            aria-controls="mega-menu-panel"
            className={`inline-flex items-center gap-1 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              isActive('/formations') || openMega === 'programs'
                ? 'border-[var(--color-accent)] text-[var(--color-primary)]'
                : 'border-transparent text-stone-700 hover:text-[var(--color-primary)] hover:border-stone-300'
            }`}
          >
            <span>{t(UI_STRINGS.nav.programs)}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                openMega === 'programs' ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            ref={(el) => {
              navRefs.current[2] = el;
            }}
            type="button"
            onClick={(e) => toggleMega('admissions', e.currentTarget)}
            onKeyDown={(e) => handleDesktopNavKeyDown(2, e)}
            aria-expanded={openMega === 'admissions'}
            aria-controls="mega-menu-panel"
            className={`inline-flex items-center gap-1 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              isActive('/admissions') || openMega === 'admissions'
                ? 'border-[var(--color-accent)] text-[var(--color-primary)]'
                : 'border-transparent text-stone-700 hover:text-[var(--color-primary)] hover:border-stone-300'
            }`}
          >
            <span>{t(UI_STRINGS.nav.admissions)}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                openMega === 'admissions' ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            ref={(el) => {
              navRefs.current[3] = el;
            }}
            type="button"
            onClick={(e) => toggleMega('research', e.currentTarget)}
            onKeyDown={(e) => handleDesktopNavKeyDown(3, e)}
            aria-expanded={openMega === 'research'}
            aria-controls="mega-menu-panel"
            className={`inline-flex items-center gap-1 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              isActive('/recherche-vie-etudiante') || openMega === 'research'
                ? 'border-[var(--color-accent)] text-[var(--color-primary)]'
                : 'border-transparent text-stone-700 hover:text-[var(--color-primary)] hover:border-stone-300'
            }`}
          >
            <span>{t(UI_STRINGS.nav.research)}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                openMega === 'research' ? 'rotate-180' : ''
              }`}
            />
          </button>

          <Link
            ref={(el) => {
              navRefs.current[4] = el;
            }}
            to="/actualites"
            onClick={() => setOpenMega(null)}
            onKeyDown={(e) => handleDesktopNavKeyDown(4, e)}
            className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
              isActive('/actualites')
                ? 'border-[var(--color-accent)] text-[var(--color-primary)]'
                : 'border-transparent text-stone-700 hover:text-[var(--color-primary)] hover:border-stone-300'
            }`}
          >
            {t(UI_STRINGS.nav.news)}
          </Link>
        </nav>

        {/* Zone 3: Language Switch + Primary Action (Desktop) & Mobile Menu Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
            aria-label={lang === 'fr' ? 'Switch to English' : 'Passer en français'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:text-[var(--color-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[var(--color-accent-dark)]" aria-hidden="true" />
            <span>{lang === 'fr' ? 'EN' : 'FR'}</span>
          </button>

          <Link
            to="/contact"
            className="hidden lg:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] transition-colors whitespace-nowrap shrink-0"
          >
            {t(UI_STRINGS.nav.contact)}
          </Link>

          <button
            ref={mobileTriggerRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={t(UI_STRINGS.nav.menu)}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[var(--color-primary)] hover:bg-stone-200/60 transition-colors cursor-pointer"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Desktop Editorial Mega-Menu */}
      <AnimatePresence>
        {openMega && (
          <motion.div
            id="mega-menu-panel"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="hidden lg:block absolute inset-x-0 top-full bg-[var(--color-surface)] border-b border-stone-300 shadow-xl"
          >
            <div className="max-w-7xl mx-auto px-8 py-10 grid grid-cols-12 gap-10">
              {openMega === 'about' && (
                <>
                  <div className="col-span-4 pr-6 border-r border-stone-200">
                    <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">
                      {t(UI_STRINGS.nav.about)}
                    </h2>
                    <p className="text-sm text-stone-600 leading-relaxed mt-3">
                      {t(UI_STRINGS.megaMenu.aboutDesc)}
                    </p>
                    <Link
                      to="/a-propos"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent-dark)] mt-5"
                    >
                      <span>{t(UI_STRINGS.megaMenu.discover)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <div className="col-span-4 space-y-3">
                    <p className="text-xs font-semibold tracking-wider uppercase text-stone-500">
                      {t(UI_STRINGS.megaMenu.quickLinks)}
                    </p>
                    <ul className="space-y-2.5 text-sm">
                      <li>
                        <Link to="/a-propos#recteur" className="text-stone-800 hover:text-[var(--color-accent-dark)] transition-colors">
                          {t(UI_STRINGS.megaMenu.rectorLink)}
                        </Link>
                      </li>
                      <li>
                        <Link to="/a-propos#histoire" className="text-stone-800 hover:text-[var(--color-accent-dark)] transition-colors">
                          {t(UI_STRINGS.megaMenu.historyLink)}
                        </Link>
                      </li>
                      <li>
                        <Link to="/a-propos#gouvernance" className="text-stone-800 hover:text-[var(--color-accent-dark)] transition-colors">
                          {t(UI_STRINGS.megaMenu.governanceLink)}
                        </Link>
                      </li>
                    </ul>
                  </div>
                  <div className="col-span-4 bg-[#EFECE4] p-6">
                    <p className="font-serif italic text-base text-[var(--color-primary)] leading-relaxed">
                      « {t(data.about.rector.quote)} »
                    </p>
                    <p className="text-xs text-stone-600 mt-3">
                      {data.about.rector.name} · {t(data.about.rector.title)}
                    </p>
                  </div>
                </>
              )}

              {openMega === 'programs' && (
                <>
                  <div className="col-span-4 pr-6 border-r border-stone-200">
                    <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">
                      {t(UI_STRINGS.nav.programs)}
                    </h2>
                    <p className="text-sm text-stone-600 leading-relaxed mt-3">
                      {t(UI_STRINGS.megaMenu.programsDesc)}
                    </p>
                    <Link
                      to="/formations"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent-dark)] mt-5"
                    >
                      <span>{t(UI_STRINGS.megaMenu.allPrograms)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <div className="col-span-8">
                    <p className="text-xs font-semibold tracking-wider uppercase text-stone-500 mb-3">
                      {lang === 'fr' ? 'Nos facultés' : 'Our Faculties'}
                    </p>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                      {data.faculties.map((fac) => (
                        <Link
                          key={fac.id}
                          to={`/formations?faculty=${fac.id}`}
                          className="group block py-1.5 border-b border-stone-200/80"
                        >
                          <div className="text-xs font-mono-tabular text-[var(--color-accent-dark)]">
                            {fac.code}
                          </div>
                          <div className="text-sm font-medium text-[var(--color-primary)] group-hover:text-[var(--color-accent-dark)] transition-colors">
                            {t(fac.name)}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {openMega === 'admissions' && (
                <>
                  <div className="col-span-5 pr-6 border-r border-stone-200">
                    <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">
                      {t(UI_STRINGS.nav.admissions)}
                    </h2>
                    <p className="text-sm text-stone-600 leading-relaxed mt-3">
                      {t(UI_STRINGS.megaMenu.admissionsDesc)}
                    </p>
                    <Link
                      to="/admissions"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent-dark)] mt-5"
                    >
                      <span>{t(UI_STRINGS.nav.apply)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <div className="col-span-4 space-y-2.5 text-sm">
                    <p className="text-xs font-semibold tracking-wider uppercase text-stone-500 mb-3">
                      {t(UI_STRINGS.megaMenu.quickLinks)}
                    </p>
                    <Link to="/admissions#etapes" className="block text-stone-800 hover:text-[var(--color-accent-dark)]">
                      {lang === 'fr' ? 'Étapes de candidature' : 'Application Steps'}
                    </Link>
                    <Link to="/admissions#frais" className="block text-stone-800 hover:text-[var(--color-accent-dark)]">
                      {t(UI_STRINGS.megaMenu.tuitionLink)}
                    </Link>
                    <Link to="/admissions#faq" className="block text-stone-800 hover:text-[var(--color-accent-dark)]">
                      {t(UI_STRINGS.megaMenu.faqLink)}
                    </Link>
                  </div>
                  <div className="col-span-3 bg-[#EFECE4] p-5 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[var(--color-accent-dark)]">
                        {t(data.admissions.sessionLabel)}
                      </p>
                      <p className="text-sm text-stone-700 mt-2">
                        {data.settings.contact.admissionsEmail}
                      </p>
                      <p className="text-xs text-stone-600 font-mono-tabular mt-1">
                        {data.settings.contact.admissionsPhone}
                      </p>
                    </div>
                  </div>
                </>
              )}

              {openMega === 'research' && (
                <>
                  <div className="col-span-5 pr-6 border-r border-stone-200">
                    <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">
                      {t(UI_STRINGS.nav.research)}
                    </h2>
                    <p className="text-sm text-stone-600 leading-relaxed mt-3">
                      {t(UI_STRINGS.megaMenu.researchDesc)}
                    </p>
                    <Link
                      to="/recherche-vie-etudiante"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent-dark)] mt-5"
                    >
                      <span>{t(UI_STRINGS.megaMenu.discover)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <div className="col-span-7 grid grid-cols-2 gap-6 text-sm">
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold tracking-wider uppercase text-stone-500">
                        {lang === 'fr' ? 'Recherche' : 'Research'}
                      </p>
                      <Link to="/recherche-vie-etudiante#laboratoires" className="block text-stone-800 hover:text-[var(--color-accent-dark)]">
                        {t(UI_STRINGS.megaMenu.labsLink)} ({data.researchCampus.labs.length})
                      </Link>
                      {data.researchCampus.labs.slice(0, 3).map((lab) => (
                        <Link
                          key={lab.id}
                          to="/recherche-vie-etudiante#laboratoires"
                          className="block text-xs text-stone-600 hover:text-[var(--color-primary)]"
                        >
                          {lab.acronym} · {t(lab.name)}
                        </Link>
                      ))}
                    </div>
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold tracking-wider uppercase text-stone-500">
                        {lang === 'fr' ? 'Vie de campus' : 'Campus Life'}
                      </p>
                      <Link to="/recherche-vie-etudiante#clubs" className="block text-stone-800 hover:text-[var(--color-accent-dark)]">
                        {t(UI_STRINGS.megaMenu.clubsLink)} ({data.researchCampus.clubs.length})
                      </Link>
                      <Link to="/recherche-vie-etudiante#galerie" className="block text-stone-800 hover:text-[var(--color-accent-dark)]">
                        {t(UI_STRINGS.megaMenu.galleryLink)}
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label={t(UI_STRINGS.nav.menu)}
            className="fixed inset-0 z-50 bg-[var(--color-primary)] text-[#F8F6F1] flex flex-col overflow-y-auto"
          >
            <div className="px-5 h-16 flex items-center justify-between border-b border-white/15 shrink-0">
              <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3">
                <UniversityCrest
                  logoUrl={data.settings.logoUrl}
                  shortName={data.settings.shortName}
                  className="w-8 h-8"
                />
                <span className="font-serif text-base font-semibold whitespace-nowrap">
                  {data.settings.shortName}
                </span>
              </Link>
              <button
                ref={mobileCloseRef}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  mobileTriggerRef.current?.focus();
                }}
                aria-label={t(UI_STRINGS.nav.close)}
                className="w-11 h-11 inline-flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex-1 px-6 py-10 flex flex-col justify-between gap-10">
              <ul className="space-y-5">
                {[
                  { to: '/', label: lang === 'fr' ? 'Accueil' : 'Home' },
                  { to: '/a-propos', label: t(UI_STRINGS.nav.about) },
                  { to: '/formations', label: t(UI_STRINGS.nav.programs) },
                  { to: '/admissions', label: t(UI_STRINGS.nav.admissions) },
                  { to: '/recherche-vie-etudiante', label: t(UI_STRINGS.nav.research) },
                  { to: '/actualites', label: t(UI_STRINGS.nav.news) },
                  { to: '/contact', label: t(UI_STRINGS.nav.contact) },
                ].map((item) => (
                  <li key={item.to} className="border-b border-white/10 pb-4">
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between font-serif text-2xl sm:text-3xl font-medium hover:text-[var(--color-accent)] transition-colors"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="w-5 h-5 opacity-60" />
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="space-y-4 pt-6 border-t border-white/15">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/25 text-sm font-medium cursor-pointer"
                  >
                    <Globe className="w-4 h-4 text-[var(--color-accent)]" />
                    <span>{lang === 'fr' ? 'English version' : 'Version française'}</span>
                  </button>
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="text-sm text-[var(--color-accent)] underline underline-offset-4"
                  >
                    {t(UI_STRINGS.nav.admin)}
                  </Link>
                </div>
                <p className="text-xs text-white/65">{t(data.settings.contact.address)}</p>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
