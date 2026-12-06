import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSEO } from '../hooks/usePageSEO';
import { UI_STRINGS } from '../data/uiStrings';
import { SafeImage } from '../components/common/SafeImage';

export default function ProgramDetailPage() {
  const { slug } = useParams();
  const { data, t, lang } = useSite();

  const program = data.programs.find((p) => p.slug === slug);
  const faculty = program ? data.faculties.find((f) => f.id === program.facultyId) : undefined;

  usePageSEO({
    route: '/formations',
    title: program ? t(program.title) : undefined,
    description: program ? t(program.summary) : undefined,
    ogImage: program?.imageUrl,
  });

  if (!program) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[var(--color-primary)]">
          {lang === 'fr' ? 'Formation introuvable' : 'Program Not Found'}
        </h1>
        <Link
          to="/formations"
          className="inline-flex items-center gap-2 mt-6 text-sm font-semibold text-[var(--color-primary)] underline underline-offset-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t(UI_STRINGS.common.backToList)}</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Hero */}
      <section className="bg-[var(--color-primary)] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/formations"
            className="inline-flex items-center gap-2 text-xs text-white/75 hover:text-[var(--color-accent)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t(UI_STRINGS.megaMenu.allPrograms)}</span>
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-[var(--color-accent)]">
            <span className="font-semibold uppercase tracking-wider">{program.level}</span>
            {faculty && (
              <>
                <span aria-hidden="true">·</span>
                <span>{t(faculty.name)}</span>
              </>
            )}
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold mt-3 max-w-4xl leading-tight headline-balance">
            {t(program.title)}
          </h1>
          <p className="text-white/80 text-base sm:text-lg max-w-3xl mt-4 leading-relaxed">
            {t(program.summary)}
          </p>
        </div>
      </section>

      {/* Main Content + Structured Academic Metadata Sidebar */}
      <section className="py-16 lg:py-20 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Editorial Main Column */}
          <div className="lg:col-span-8 space-y-12">
            <div className="aspect-[16/9] overflow-hidden bg-stone-200 border border-stone-200">
              <SafeImage
                src={program.imageUrl}
                alt={t(program.title)}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
                {lang === 'fr' ? 'Objectifs pédagogiques' : 'Academic Objectives'}
              </h2>
              <p className="text-stone-700 leading-[1.8] mt-4">{t(program.objectives)}</p>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
                {lang === 'fr' ? 'Architecture du programme' : 'Curriculum Structure'}
              </h2>
              <ol className="mt-5 space-y-4">
                {program.curriculum.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-4 p-4 bg-white border border-stone-200"
                  >
                    <span className="font-mono-tabular text-xs font-semibold text-[var(--color-accent-dark)] mt-0.5">
                      0{idx + 1}
                    </span>
                    <span className="text-sm sm:text-base text-stone-800 leading-relaxed">
                      {t(item)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
                {lang === 'fr' ? 'Conditions d’admission' : 'Entry Prerequisites'}
              </h2>
              <p className="text-stone-700 leading-[1.8] mt-4">{t(program.prerequisites)}</p>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
                {lang === 'fr' ? 'Débouchés & Carrières' : 'Career Pathways'}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {program.careers.map((career, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-stone-700">
                    <Check className="w-4 h-4 text-[var(--color-accent-dark)] shrink-0" />
                    <span>{t(career)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Institutional Facts Sheet Sidebar */}
          <aside className="lg:col-span-4 bg-white border border-stone-200 p-7 space-y-6 lg:sticky lg:top-24">
            <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
              {lang === 'fr' ? 'Repères clés' : 'Program Facts'}
            </h3>
            <dl className="divide-y divide-stone-200 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-stone-500">{lang === 'fr' ? 'Grade' : 'Degree'}</dt>
                <dd className="font-medium text-[var(--color-primary)] text-right">{program.level}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-stone-500">{lang === 'fr' ? 'Durée' : 'Duration'}</dt>
                <dd className="font-medium text-stone-800 text-right">{t(program.duration)}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-stone-500">{lang === 'fr' ? 'Crédits' : 'Credits'}</dt>
                <dd className="font-mono-tabular font-medium text-stone-800 text-right">{program.credits}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-stone-500">{lang === 'fr' ? 'Langue' : 'Language'}</dt>
                <dd className="font-medium text-stone-800 text-right">{t(program.language)}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-stone-500">{lang === 'fr' ? 'Droits annuels' : 'Annual Tuition'}</dt>
                <dd className="font-mono-tabular font-semibold text-[var(--color-primary)] text-right">
                  {program.tuitionYearlyFcfa.toLocaleString('fr-FR')} FCFA
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-stone-500">{lang === 'fr' ? 'Responsable' : 'Coordinator'}</dt>
                <dd className="font-medium text-stone-800 text-right">{program.coordinator}</dd>
              </div>
              {faculty && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-stone-500">{lang === 'fr' ? 'Contact faculté' : 'Faculty Email'}</dt>
                  <dd className="text-right">
                    <a
                      href={`mailto:${faculty.email}`}
                      className="text-[var(--color-accent-dark)] hover:underline"
                    >
                      {faculty.email}
                    </a>
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-2 space-y-3">
              <Link
                to="/admissions#candidature"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] transition-colors"
              >
                <span>{t(UI_STRINGS.nav.apply)}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/admissions#frais"
                className="w-full inline-flex items-center justify-center px-5 py-2.5 text-xs font-medium border border-stone-300 text-stone-700 hover:border-[var(--color-primary)] transition-colors"
              >
                {t(UI_STRINGS.megaMenu.tuitionLink)}
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
