import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSEO } from '../hooks/usePageSEO';
import { UI_STRINGS } from '../data/uiStrings';
import type { ProgramLevel } from '../types/cms';

const LEVELS: Array<'ALL' | ProgramLevel> = ['ALL', 'Licence', 'Master', 'Ingénieur', 'Doctorat'];

export default function ProgramsPage() {
  const { data, t, lang } = useSite();
  usePageSEO({ route: '/formations' });
  const [searchParams, setSearchParams] = useSearchParams();

  const initialFaculty = searchParams.get('faculty') || 'ALL';
  const [selectedFaculty, setSelectedFaculty] = useState<string>(initialFaculty);
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | ProgramLevel>('ALL');
  const [query, setQuery] = useState('');

  const handleFacultyChange = (facId: string) => {
    setSelectedFaculty(facId);
    if (facId === 'ALL') {
      searchParams.delete('faculty');
    } else {
      searchParams.set('faculty', facId);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredPrograms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.programs.filter((prog) => {
      if (selectedFaculty !== 'ALL' && prog.facultyId !== selectedFaculty) return false;
      if (selectedLevel !== 'ALL' && prog.level !== selectedLevel) return false;
      if (q) {
        const hay = `${prog.title.fr} ${prog.title.en} ${prog.summary.fr} ${prog.summary.en} ${prog.level}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.programs, selectedFaculty, selectedLevel, query]);

  const facultyById = useMemo(
    () => new Map(data.faculties.map((f) => [f.id, f])),
    [data.faculties]
  );

  return (
    <div>
      {/* Header */}
      <section className="bg-[var(--color-primary)] text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent)]">
            {lang === 'fr' ? 'Offre académique · Système LMD' : 'Academic Catalog · LMD Framework'}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-3 max-w-3xl headline-balance">
            {lang === 'fr' ? 'Facultés & Catalogue des formations' : 'Faculties & Degree Programs'}
          </h1>
          <p className="text-white/80 text-base sm:text-lg max-w-2xl mt-4 leading-relaxed">
            {t(data.home.facultiesIntro)}
          </p>
        </div>
      </section>

      {/* Faculties Overview Bar */}
      <section className="bg-[#EFECE4] border-b border-stone-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {data.faculties.map((fac) => {
              const active = selectedFaculty === fac.id;
              return (
                <button
                  key={fac.id}
                  type="button"
                  onClick={() => handleFacultyChange(active ? 'ALL' : fac.id)}
                  className={`text-left p-4 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                      : 'bg-[var(--color-surface)] text-[var(--color-ink)] border-stone-200 hover:border-[var(--color-accent)]'
                  }`}
                >
                  <div
                    className={`font-mono-tabular text-xs font-medium ${
                      active ? 'text-[var(--color-accent)]' : 'text-[var(--color-accent-dark)]'
                    }`}
                  >
                    {fac.code}
                  </div>
                  <div className="font-serif text-sm font-semibold mt-1 leading-snug">
                    {t(fac.name)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filter Toolbar & Program List */}
      <section className="py-14 lg:py-20 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-stone-200">
            {/* Level Tabs */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFECE4] border border-stone-200">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedLevel === lvl
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'text-stone-700 hover:text-[var(--color-primary)]'
                  }`}
                >
                  {lvl === 'ALL' ? t(UI_STRINGS.common.all) : lvl}
                </button>
              ))}
            </div>

            {/* Search & Faculty Reset */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    lang === 'fr' ? 'Rechercher une formation...' : 'Search a degree program...'
                  }
                  className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                />
              </div>
              {(selectedFaculty !== 'ALL' || selectedLevel !== 'ALL' || query) && (
                <button
                  type="button"
                  onClick={() => {
                    handleFacultyChange('ALL');
                    setSelectedLevel('ALL');
                    setQuery('');
                  }}
                  className="text-xs font-medium text-[var(--color-accent-dark)] hover:underline cursor-pointer whitespace-nowrap"
                >
                  {t(UI_STRINGS.common.resetFilters)}
                </button>
              )}
            </div>
          </div>

          {/* Count */}
          <div className="mt-6 text-xs text-stone-500 font-mono-tabular">
            {filteredPrograms.length}{' '}
            {lang === 'fr'
              ? filteredPrograms.length > 1
                ? 'formations trouvées'
                : 'formation trouvée'
              : filteredPrograms.length === 1
                ? 'program found'
                : 'programs found'}
          </div>

          {filteredPrograms.length === 0 ? (
            <div className="mt-10 py-16 text-center border border-stone-200 bg-white">
              <p className="text-stone-600">{t(UI_STRINGS.common.noResults)}</p>
            </div>
          ) : (
            <div className="mt-6 divide-y divide-stone-200 border-y border-stone-200 bg-white">
              {filteredPrograms.map((prog) => {
                const fac = facultyById.get(prog.facultyId);
                return (
                  <Link
                    key={prog.id}
                    to={`/formations/${prog.slug}`}
                    className="group block p-6 sm:p-8 hover:bg-[#F8F6F1] transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                          <span className="font-semibold text-[var(--color-accent-dark)]">
                            {prog.level}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{fac ? t(fac.name) : ''}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{t(prog.duration)}</span>
                        </div>
                        <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)] mt-2 group-hover:text-[var(--color-accent-dark)] transition-colors">
                          {t(prog.title)}
                        </h2>
                        <p className="text-sm text-stone-600 mt-2.5 leading-relaxed">
                          {t(prog.summary)}
                        </p>
                      </div>

                      <div className="flex lg:flex-col items-center lg:items-end justify-between gap-2 shrink-0 pt-2 lg:pt-0">
                        <div className="font-mono-tabular text-sm font-medium text-[var(--color-primary)]">
                          {prog.tuitionYearlyFcfa.toLocaleString('fr-FR')} {t(UI_STRINGS.common.fcfaPerYear)}
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] group-hover:text-[var(--color-accent-dark)]">
                          <span>{lang === 'fr' ? 'Fiche détaillée' : 'Program details'}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
