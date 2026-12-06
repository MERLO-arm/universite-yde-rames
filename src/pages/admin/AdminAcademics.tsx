import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { INSTITUTIONAL_IMAGES } from '../../assets/institutionalImages';
import { LocalizedInput } from '../../components/admin/LocalizedInput';
import { ImageField } from '../../components/admin/ImageField';
import type { Faculty, GovernanceMember, Program, ProgramLevel } from '../../types/cms';

type SubTab = 'programs' | 'faculties' | 'team';

export default function AdminAcademics() {
  const { data, updateData } = useSite();
  const [subTab, setSubTab] = useState<SubTab>('programs');
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(
    data.programs[0]?.id ?? null
  );
  const [selectedFacultyId, setSelectedFacultyId] = useState<string | null>(
    data.faculties[0]?.id ?? null
  );

  const selectedProgram = data.programs.find((p) => p.id === selectedProgramId) || null;
  const selectedFaculty = data.faculties.find((f) => f.id === selectedFacultyId) || null;

  const updateProgram = (id: string, patch: Partial<Program>) =>
    updateData((prev) => ({
      ...prev,
      programs: prev.programs.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));

  const addProgram = async () => {
    const id = `prog-${Date.now()}`;
    const newProg: Program = {
      id,
      slug: `nouvelle-formation-${Date.now()}`,
      facultyId: data.faculties[0]?.id || 'fac-sciences',
      level: 'Master',
      title: { fr: 'Nouvelle formation académique', en: 'New Academic Program' },
      duration: { fr: '2 ans (120 crédits ECTS)', en: '2 years (120 ECTS credits)' },
      language: { fr: 'Français / Anglais', en: 'French / English' },
      credits: '120 ECTS',
      tuitionYearlyFcfa: 450000,
      summary: { fr: 'Présentation synthétique de la formation.', en: 'Concise program overview.' },
      objectives: { fr: 'Objectifs pédagogiques détaillés.', en: 'Detailed learning objectives.' },
      prerequisites: { fr: 'Diplôme requis à l’entrée.', en: 'Required entry qualification.' },
      curriculum: [{ fr: 'Semestre 1 : Tronc commun fondamental', en: 'Semester 1: Core foundations' }],
      careers: [{ fr: 'Débouché professionnel principal', en: 'Primary career track' }],
      coordinator: 'Pr. Responsable',
      imageUrl: INSTITUTIONAL_IMAGES.library,
    };
    await updateData((prev) => ({ ...prev, programs: [newProg, ...prev.programs] }));
    setSelectedProgramId(id);
  };

  const addFaculty = async () => {
    const id = `fac-${Date.now()}`;
    const newFac: Faculty = {
      id,
      code: 'NOUV',
      name: { fr: 'Nouvelle Faculté', en: 'New Faculty' },
      dean: 'Pr. Doyen',
      description: { fr: 'Présentation de la faculté.', en: 'Faculty overview.' },
      building: { fr: 'Campus Yaoundé', en: 'Yaoundé Campus' },
      email: 'faculte@uly-yaounde.cm',
      imageUrl: INSTITUTIONAL_IMAGES.campusHero,
    };
    await updateData((prev) => ({ ...prev, faculties: [...prev.faculties, newFac] }));
    setSelectedFacultyId(id);
  };

  const addTeamMember = async () => {
    const member: GovernanceMember = {
      id: `gov-${Date.now()}`,
      name: 'Pr. Nouveau Membre',
      role: { fr: 'Vice-Recteur / Directeur', en: 'Vice-Rector / Director' },
      department: { fr: 'Rectorat', en: 'Rectorate' },
      bio: { fr: 'Notice biographique.', en: 'Short biography.' },
      email: 'direction@uly-yaounde.cm',
    };
    await updateData((prev) => ({
      ...prev,
      about: { ...prev.about, governance: [...prev.about.governance, member] },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-stone-200">
        <p className="text-xs text-stone-500">Administration / Catalogue & Gouvernance</p>
        <h1 className="font-serif text-3xl font-semibold text-[var(--color-primary)] mt-1">
          Facultés, Formations & Équipe
        </h1>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1 p-1 bg-white border border-stone-200">
        {(
          [
            { id: 'programs', label: `Formations (${data.programs.length})` },
            { id: 'faculties', label: `Facultés (${data.faculties.length})` },
            { id: 'team', label: `Équipe & Gouvernance (${data.about.governance.length})` },
          ] as Array<{ id: SubTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-medium cursor-pointer ${
              subTab === tab.id
                ? 'bg-[var(--color-primary)] text-white'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* PROGRAMS CRUD */}
      {subTab === 'programs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-stone-200">
            <div className="p-3 border-b border-stone-200">
              <button
                type="button"
                onClick={addProgram}
                className="w-full py-2 px-3 text-xs font-semibold bg-[var(--color-primary)] text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter une formation</span>
              </button>
            </div>
            <div className="divide-y divide-stone-200 max-h-[560px] overflow-y-auto">
              {data.programs.map((prog) => (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => setSelectedProgramId(prog.id)}
                  className={`w-full text-left p-3.5 cursor-pointer ${
                    selectedProgramId === prog.id ? 'bg-stone-100' : 'hover:bg-stone-50'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-[var(--color-accent-dark)]">
                    {prog.level}
                  </div>
                  <div className="text-xs font-medium text-[var(--color-primary)] mt-0.5 line-clamp-2">
                    {prog.title.fr}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-stone-200 p-6">
            {selectedProgram ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                  <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">
                    Fiche formation
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      updateData((p) => ({
                        ...p,
                        programs: p.programs.filter((x) => x.id !== selectedProgram.id),
                      }));
                      setSelectedProgramId(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Supprimer</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Niveau</label>
                    <select
                      value={selectedProgram.level}
                      onChange={(e) =>
                        updateProgram(selectedProgram.id, {
                          level: e.target.value as ProgramLevel,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300"
                    >
                      {(['Licence', 'Master', 'Ingénieur', 'Doctorat'] as ProgramLevel[]).map(
                        (lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Faculté
                    </label>
                    <select
                      value={selectedProgram.facultyId}
                      onChange={(e) =>
                        updateProgram(selectedProgram.id, { facultyId: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300"
                    >
                      {data.faculties.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.code} — {f.name.fr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Frais annuels (FCFA)
                    </label>
                    <input
                      type="number"
                      value={selectedProgram.tuitionYearlyFcfa}
                      onChange={(e) =>
                        updateProgram(selectedProgram.id, {
                          tuitionYearlyFcfa: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 text-xs font-mono-tabular bg-stone-50 border border-stone-300"
                    />
                  </div>
                </div>

                <LocalizedInput
                  label="Intitulé de la formation"
                  value={selectedProgram.title}
                  onChange={(title) => updateProgram(selectedProgram.id, { title })}
                />
                <LocalizedInput
                  label="Résumé"
                  multiline
                  rows={2}
                  value={selectedProgram.summary}
                  onChange={(summary) => updateProgram(selectedProgram.id, { summary })}
                />
                <LocalizedInput
                  label="Objectifs pédagogiques"
                  multiline
                  rows={3}
                  value={selectedProgram.objectives}
                  onChange={(objectives) => updateProgram(selectedProgram.id, { objectives })}
                />
                <LocalizedInput
                  label="Prérequis d’admission"
                  multiline
                  rows={2}
                  value={selectedProgram.prerequisites}
                  onChange={(prerequisites) =>
                    updateProgram(selectedProgram.id, { prerequisites })
                  }
                />
                <ImageField
                  label="Image d’illustration"
                  value={selectedProgram.imageUrl}
                  defaultAspect="16:9"
                  onChange={(imageUrl) => updateProgram(selectedProgram.id, { imageUrl })}
                />
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-stone-500">
                Sélectionnez une formation à gauche.
              </div>
            )}
          </div>
        </div>
      )}

      {/* FACULTIES CRUD */}
      {subTab === 'faculties' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-stone-200">
            <div className="p-3 border-b border-stone-200">
              <button
                type="button"
                onClick={addFaculty}
                className="w-full py-2 px-3 text-xs font-semibold bg-[var(--color-primary)] text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter une faculté</span>
              </button>
            </div>
            <div className="divide-y divide-stone-200">
              {data.faculties.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFacultyId(f.id)}
                  className={`w-full text-left p-3.5 cursor-pointer ${
                    selectedFacultyId === f.id ? 'bg-stone-100' : 'hover:bg-stone-50'
                  }`}
                >
                  <div className="font-mono-tabular text-[11px] font-semibold text-[var(--color-accent-dark)]">
                    {f.code}
                  </div>
                  <div className="text-xs font-medium text-[var(--color-primary)] mt-0.5">
                    {f.name.fr}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-stone-200 p-6">
            {selectedFaculty ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                  <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">
                    Édition de la faculté
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      updateData((p) => ({
                        ...p,
                        faculties: p.faculties.filter((x) => x.id !== selectedFaculty.id),
                      }));
                      setSelectedFacultyId(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Supprimer</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Sigle</label>
                    <input
                      type="text"
                      value={selectedFaculty.code}
                      onChange={(e) =>
                        updateData((p) => ({
                          ...p,
                          faculties: p.faculties.map((x) =>
                            x.id === selectedFaculty.id ? { ...x, code: e.target.value } : x
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs font-mono-tabular bg-stone-50 border border-stone-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Doyen</label>
                    <input
                      type="text"
                      value={selectedFaculty.dean}
                      onChange={(e) =>
                        updateData((p) => ({
                          ...p,
                          faculties: p.faculties.map((x) =>
                            x.id === selectedFaculty.id ? { ...x, dean: e.target.value } : x
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">E-mail</label>
                    <input
                      type="email"
                      value={selectedFaculty.email}
                      onChange={(e) =>
                        updateData((p) => ({
                          ...p,
                          faculties: p.faculties.map((x) =>
                            x.id === selectedFaculty.id ? { ...x, email: e.target.value } : x
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300"
                    />
                  </div>
                </div>

                <LocalizedInput
                  label="Nom de la faculté"
                  value={selectedFaculty.name}
                  onChange={(name) =>
                    updateData((p) => ({
                      ...p,
                      faculties: p.faculties.map((x) =>
                        x.id === selectedFaculty.id ? { ...x, name } : x
                      ),
                    }))
                  }
                />
                <LocalizedInput
                  label="Description"
                  multiline
                  rows={3}
                  value={selectedFaculty.description}
                  onChange={(description) =>
                    updateData((p) => ({
                      ...p,
                      faculties: p.faculties.map((x) =>
                        x.id === selectedFaculty.id ? { ...x, description } : x
                      ),
                    }))
                  }
                />
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-stone-500">
                Sélectionnez une faculté à gauche.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TEAM / GOVERNANCE CRUD */}
      {subTab === 'team' && (
        <div className="bg-white border border-stone-200 p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-stone-200">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">
              Membres de la gouvernance & du Rectorat
            </h2>
            <button
              type="button"
              onClick={addTeamMember}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[var(--color-primary)] text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ajouter un membre</span>
            </button>
          </div>
          <div className="space-y-4">
            {data.about.governance.map((member, idx) => (
              <div key={member.id} className="p-4 bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-3 flex-1">
                    <input
                      type="text"
                      value={member.name}
                      onChange={(e) => {
                        const name = e.target.value;
                        updateData((p) => ({
                          ...p,
                          about: {
                            ...p.about,
                            governance: p.about.governance.map((m, i) =>
                              i === idx ? { ...m, name } : m
                            ),
                          },
                        }));
                      }}
                      className="px-3 py-1.5 text-sm font-semibold bg-white border border-stone-300 flex-1 min-w-[200px]"
                    />
                    <input
                      type="email"
                      value={member.email}
                      onChange={(e) => {
                        const email = e.target.value;
                        updateData((p) => ({
                          ...p,
                          about: {
                            ...p.about,
                            governance: p.about.governance.map((m, i) =>
                              i === idx ? { ...m, email } : m
                            ),
                          },
                        }));
                      }}
                      className="px-3 py-1.5 text-xs bg-white border border-stone-300 min-w-[220px]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          governance: p.about.governance.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="p-1.5 text-stone-400 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <LocalizedInput
                  label="Fonction"
                  value={member.role}
                  onChange={(role) =>
                    updateData((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        governance: p.about.governance.map((m, i) =>
                          i === idx ? { ...m, role } : m
                        ),
                      },
                    }))
                  }
                />
                <LocalizedInput
                  label="Notice biographique"
                  value={member.bio}
                  onChange={(bio) =>
                    updateData((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        governance: p.about.governance.map((m, i) =>
                          i === idx ? { ...m, bio } : m
                        ),
                      },
                    }))
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
