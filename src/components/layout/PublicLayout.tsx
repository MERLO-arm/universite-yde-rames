import { Outlet } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { AlertBar } from './AlertBar';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

export function PublicLayout() {
  const { data, isLoaded, loadError, lang } = useSite();

  if (!isLoaded) {
    return (
      <div
        key="portal-loading"
        aria-busy="true"
        className="min-h-screen flex items-center justify-center bg-[var(--color-surface)] text-[var(--color-ink)]"
      >
        <div className="text-xs font-mono-tabular text-stone-500 tracking-wider">
          {lang === 'fr' ? 'Chargement du portail institutionnel...' : 'Loading institutional portal...'}
        </div>
      </div>
    );
  }

  return (
    <div
      key="portal-ready"
      className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-ink)]"
    >
      {data.settings.isDemo && (
        <div
          role="note"
          className="bg-[#EFECE4] border-b border-stone-300 text-stone-700 text-xs text-center px-4 py-1.5"
        >
          {lang === 'fr'
            ? 'Contenu de démonstration — Université fictive. Désactivez le mode démonstration dans Paramètres avant la mise en ligne.'
            : 'Demonstration content — Fictional university. Disable demonstration mode in Settings before going live.'}
        </div>
      )}
      <AlertBar />
      <SiteHeader />
      {loadError && (
        <div
          role="alert"
          className="bg-red-50 border-b border-red-200 text-red-900 text-xs sm:text-sm px-4 py-2.5 text-center"
        >
          {loadError}
        </div>
      )}
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
