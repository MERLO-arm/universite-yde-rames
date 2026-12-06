import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { usePageSEO } from '../hooks/usePageSEO';

interface LegalPageProps {
  mode: 'mentions' | 'privacy';
}

export default function LegalPage({ mode }: LegalPageProps) {
  const { data, t, lang } = useSite();
  const title = mode === 'mentions' ? t(data.legal.mentionsTitle) : t(data.legal.privacyTitle);
  const body = mode === 'mentions' ? t(data.legal.mentionsBody) : t(data.legal.privacyBody);

  usePageSEO({
    route: mode === 'mentions' ? '/mentions-legales' : '/confidentialite',
    title,
  });

  const paragraphs = body
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section className="py-16 lg:py-24 bg-[var(--color-surface)]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent-dark)]">
          {t(data.settings.name)}
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[var(--color-primary)] mt-2 pb-6 border-b border-stone-300">
          {title}
        </h1>
        <div className="mt-8 space-y-5 text-base text-stone-700 leading-[1.8]">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
        <div className="mt-10 pt-6 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
          <span>
            {lang === 'fr' ? 'Dernière mise à jour :' : 'Last updated:'} {data.legal.updatedAt}
          </span>
          <Link
            to={mode === 'mentions' ? '/confidentialite' : '/mentions-legales'}
            className="text-[var(--color-primary)] hover:underline"
          >
            {mode === 'mentions'
              ? t(data.legal.privacyTitle)
              : t(data.legal.mentionsTitle)}
          </Link>
        </div>
      </div>
    </section>
  );
}
