import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export default function NotFoundPage() {
  const { lang } = useSite();

  return (
    <section className="py-24 lg:py-36 bg-[var(--color-surface)]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
        <p className="font-mono-tabular text-sm text-[var(--color-accent-dark)]">404</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[var(--color-primary)] mt-3">
          {lang === 'fr' ? 'Page introuvable' : 'Page Not Found'}
        </h1>
        <p className="text-stone-600 mt-4 leading-relaxed">
          {lang === 'fr'
            ? 'La page que vous recherchez a peut-être été déplacée ou n’existe plus sur le portail institutionnel.'
            : 'The page you are looking for may have been moved or no longer exists on our institutional portal.'}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'fr' ? 'Retour à l’accueil' : 'Return Home'}</span>
          </Link>
          <Link
            to="/formations"
            className="px-6 py-3 text-sm font-medium border border-stone-300 text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-colors"
          >
            {lang === 'fr' ? 'Catalogue des formations' : 'Academic Catalog'}
          </Link>
        </div>
      </div>
    </section>
  );
}
