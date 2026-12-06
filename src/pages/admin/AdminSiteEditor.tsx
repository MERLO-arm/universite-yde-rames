import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { LocalizedInput } from '../../components/admin/LocalizedInput';
import { ImageField } from '../../components/admin/ImageField';
import type { HomeBlockId } from '../../types/cms';

type PageTab = 'home' | 'about' | 'admissions' | 'research' | 'legal';

const BLOCK_LABELS: Record<HomeBlockId, string> = {
  hero: 'Hero plein écran',
  keyFigures: 'Chiffres clés',
  featuredNews: 'À la une (3 actualités)',
  faculties: 'Facultés & Formations',
  agenda: 'Agenda & Rendez-vous',
  testimonials: 'Témoignages',
  admissionsBanner: 'Bloc Admissions',
  contactCta: 'CTA Contact',
};

export default function AdminSiteEditor() {
  const { data, updateData } = useSite();
  const [pageTab, setPageTab] = useState<PageTab>('home');
  const [savedNotice, setSavedNotice] = useState(false);
  const [draggedBlock, setDraggedBlock] = useState<HomeBlockId | null>(null);

  const flashSaved = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  // Drag & Drop Block Reordering on Home Page
  const reorderBlock = async (fromId: HomeBlockId, toId: HomeBlockId) => {
    if (fromId === toId) return;
    await updateData((prev) => {
      const nextOrder = [...prev.home.blockOrder];
      const fromIdx = nextOrder.indexOf(fromId);
      const toIdx = nextOrder.indexOf(toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      nextOrder.splice(fromIdx, 1);
      nextOrder.splice(toIdx, 0, fromId);
      return { ...prev, home: { ...prev.home, blockOrder: nextOrder } };
    });
    flashSaved();
  };

  const shiftBlock = async (id: HomeBlockId, direction: -1 | 1) => {
    const idx = data.home.blockOrder.indexOf(id);
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= data.home.blockOrder.length) return;
    await reorderBlock(id, data.home.blockOrder[targetIdx]);
  };

  const toggleBlockVisibility = async (id: HomeBlockId) => {
    await updateData((prev) => {
      const hidden = prev.home.hiddenBlocks.includes(id)
        ? prev.home.hiddenBlocks.filter((b) => b !== id)
        : [...prev.home.hiddenBlocks, id];
      return { ...prev, home: { ...prev.home, hiddenBlocks: hidden } };
    });
    flashSaved();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <p className="text-xs text-stone-500">Administration / Éditeur du site</p>
          <h1 className="font-serif text-3xl font-semibold text-[var(--color-primary)] mt-1">
            Éditeur de contenu par page (FR / EN)
          </h1>
        </div>
        {savedNotice && (
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <Check className="w-4 h-4" />
            <span>Modifications enregistrées en direct</span>
          </div>
        )}
      </div>

      {/* Page Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-white border border-stone-200">
        {(
          [
            { id: 'home', label: 'Accueil & Ordre des blocs' },
            { id: 'about', label: 'À propos, Recteur & Frise' },
            { id: 'admissions', label: 'Admissions, Frais & FAQ' },
            { id: 'research', label: 'Recherche, Clubs & Galerie' },
            { id: 'legal', label: 'Pages légales' },
          ] as Array<{ id: PageTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPageTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
              pageTab === tab.id
                ? 'bg-[var(--color-primary)] text-white'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: HOME */}
      {pageTab === 'home' && (
        <div className="space-y-8">
          {/* Drag and drop block order */}
          <section className="bg-white border border-stone-200 p-6 space-y-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">
                Ordre & visibilité des blocs de l’Accueil
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Glissez-déposez un bloc ou utilisez les flèches pour réorganiser instantanément la page d’accueil publique.
              </p>
            </div>
            <div className="divide-y divide-stone-200 border border-stone-200">
              {data.home.blockOrder.map((blockId, idx) => {
                const isHidden = data.home.hiddenBlocks.includes(blockId);
                return (
                  <div
                    key={blockId}
                    draggable
                    onDragStart={() => setDraggedBlock(blockId)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedBlock) reorderBlock(draggedBlock, blockId);
                      setDraggedBlock(null);
                    }}
                    className={`px-4 py-3 flex items-center justify-between gap-4 bg-white hover:bg-stone-50 cursor-grab active:cursor-grabbing ${
                      isHidden ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <GripVertical className="w-4 h-4 text-stone-400" />
                      <span className="font-mono-tabular text-xs text-stone-400">0{idx + 1}</span>
                      <span className="text-sm font-medium text-[var(--color-primary)]">
                        {BLOCK_LABELS[blockId]}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => shiftBlock(blockId, -1)}
                        disabled={idx === 0}
                        title="Monter"
                        className="p-1.5 text-stone-600 hover:bg-stone-200 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => shiftBlock(blockId, 1)}
                        disabled={idx === data.home.blockOrder.length - 1}
                        title="Descendre"
                        className="p-1.5 text-stone-600 hover:bg-stone-200 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBlockVisibility(blockId)}
                        title={isHidden ? 'Afficher' : 'Masquer'}
                        className="p-1.5 text-stone-600 hover:bg-stone-200 cursor-pointer"
                      >
                        {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Hero Section */}
          <section className="bg-white border border-stone-200 p-6 space-y-5">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
              Section Hero plein écran
            </h2>
            <LocalizedInput
              label="Surtitre (Eyebrow)"
              value={data.home.hero.eyebrow}
              onChange={(eyebrow) => {
                updateData((p) => ({ ...p, home: { ...p.home, hero: { ...p.home.hero, eyebrow } } }));
                flashSaved();
              }}
            />
            <LocalizedInput
              label="Titre principal"
              value={data.home.hero.title}
              onChange={(title) => {
                updateData((p) => ({ ...p, home: { ...p.home, hero: { ...p.home.hero, title } } }));
                flashSaved();
              }}
            />
            <LocalizedInput
              label="Sous-titre"
              multiline
              rows={2}
              value={data.home.hero.subtitle}
              onChange={(subtitle) => {
                updateData((p) => ({ ...p, home: { ...p.home, hero: { ...p.home.hero, subtitle } } }));
                flashSaved();
              }}
            />
            <ImageField
              label="Photographie principale du Hero (16:9)"
              value={data.home.hero.imageUrl}
              defaultAspect="16:9"
              onChange={(imageUrl) => {
                updateData((p) => ({ ...p, home: { ...p.home, hero: { ...p.home.hero, imageUrl } } }));
                flashSaved();
              }}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <LocalizedInput
                label="Libellé CTA Principal"
                value={data.home.hero.primaryCtaLabel}
                onChange={(primaryCtaLabel) => {
                  updateData((p) => ({
                    ...p,
                    home: { ...p.home, hero: { ...p.home.hero, primaryCtaLabel } },
                  }));
                  flashSaved();
                }}
              />
              <LocalizedInput
                label="Libellé CTA Secondaire"
                value={data.home.hero.secondaryCtaLabel}
                onChange={(secondaryCtaLabel) => {
                  updateData((p) => ({
                    ...p,
                    home: { ...p.home, hero: { ...p.home.hero, secondaryCtaLabel } },
                  }));
                  flashSaved();
                }}
              />
            </div>
          </section>

          {/* Key Figures */}
          <section className="bg-white border border-stone-200 p-6 space-y-5">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
              Chiffres clés
            </h2>
            <div className="space-y-4">
              {data.home.keyFigures.map((kf, idx) => (
                <div key={kf.id} className="p-4 bg-stone-50 border border-stone-200 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Valeur affichée
                      </label>
                      <input
                        type="text"
                        value={kf.value}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateData((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              keyFigures: p.home.keyFigures.map((item, i) =>
                                i === idx ? { ...item, value: val } : item
                              ),
                            },
                          }));
                          flashSaved();
                        }}
                        className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-stone-300"
                      />
                    </div>
                  </div>
                  <LocalizedInput
                    label="Intitulé"
                    value={kf.label}
                    onChange={(label) => {
                      updateData((p) => ({
                        ...p,
                        home: {
                          ...p.home,
                          keyFigures: p.home.keyFigures.map((item, i) =>
                            i === idx ? { ...item, label } : item
                          ),
                        },
                      }));
                      flashSaved();
                    }}
                  />
                  <LocalizedInput
                    label="Précision contextuelle"
                    value={kf.context}
                    onChange={(context) => {
                      updateData((p) => ({
                        ...p,
                        home: {
                          ...p.home,
                          keyFigures: p.home.keyFigures.map((item, i) =>
                            i === idx ? { ...item, context } : item
                          ),
                        },
                      }));
                      flashSaved();
                    }}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Admissions Block & Contact CTA */}
          <section className="bg-white border border-stone-200 p-6 space-y-5">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
              Bloc Admissions & Bandeau Contact
            </h2>
            <LocalizedInput
              label="Titre Bloc Admissions"
              value={data.home.admissionsBlock.title}
              onChange={(title) => {
                updateData((p) => ({
                  ...p,
                  home: { ...p.home, admissionsBlock: { ...p.home.admissionsBlock, title } },
                }));
                flashSaved();
              }}
            />
            <LocalizedInput
              label="Description Bloc Admissions"
              multiline
              rows={2}
              value={data.home.admissionsBlock.description}
              onChange={(description) => {
                updateData((p) => ({
                  ...p,
                  home: { ...p.home, admissionsBlock: { ...p.home.admissionsBlock, description } },
                }));
                flashSaved();
              }}
            />
            <ImageField
              label="Photo Bloc Admissions (4:3)"
              value={data.home.admissionsBlock.imageUrl}
              defaultAspect="4:3"
              onChange={(imageUrl) => {
                updateData((p) => ({
                  ...p,
                  home: { ...p.home, admissionsBlock: { ...p.home.admissionsBlock, imageUrl } },
                }));
                flashSaved();
              }}
            />
            <LocalizedInput
              label="Titre CTA Contact"
              value={data.home.contactCta.title}
              onChange={(title) => {
                updateData((p) => ({
                  ...p,
                  home: { ...p.home, contactCta: { ...p.home.contactCta, title } },
                }));
                flashSaved();
              }}
            />
          </section>
        </div>
      )}

      {/* TAB 2: ABOUT & TIMELINE */}
      {pageTab === 'about' && (
        <div className="space-y-8">
          <section className="bg-white border border-stone-200 p-6 space-y-5">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
              Mot du Recteur & Mission
            </h2>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Nom du Recteur
              </label>
              <input
                type="text"
                value={data.about.rector.name}
                onChange={(e) => {
                  const name = e.target.value;
                  updateData((p) => ({
                    ...p,
                    about: { ...p.about, rector: { ...p.about.rector, name } },
                  }));
                  flashSaved();
                }}
                className="w-full max-w-md px-3 py-2 text-sm bg-white border border-stone-300"
              />
            </div>
            <ImageField
              label="Portrait du Recteur (3:4)"
              value={data.about.rector.imageUrl}
              defaultAspect="3:4"
              onChange={(imageUrl) => {
                updateData((p) => ({
                  ...p,
                  about: { ...p.about, rector: { ...p.about.rector, imageUrl } },
                }));
                flashSaved();
              }}
            />
            <LocalizedInput
              label="Citation mise en exergue"
              multiline
              rows={2}
              value={data.about.rector.quote}
              onChange={(quote) => {
                updateData((p) => ({
                  ...p,
                  about: { ...p.about, rector: { ...p.about.rector, quote } },
                }));
                flashSaved();
              }}
            />
            <LocalizedInput
              label="Déclaration de Mission"
              multiline
              rows={2}
              value={data.about.missionStatement}
              onChange={(missionStatement) => {
                updateData((p) => ({ ...p, about: { ...p.about, missionStatement } }));
                flashSaved();
              }}
            />
          </section>

          {/* Historical Timeline CRUD */}
          <section className="bg-white border border-stone-200 p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">
                Frise chronologique ({data.about.timeline.length} étapes)
              </h2>
              <button
                type="button"
                onClick={() => {
                  updateData((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      timeline: [
                        ...p.about.timeline,
                        {
                          id: `tl-${Date.now()}`,
                          year: '2027',
                          decade: '2020s',
                          title: { fr: 'Nouvelle étape historique', en: 'New Historical Milestone' },
                          summary: { fr: 'Résumé de l’événement fondateur.', en: 'Summary of the milestone.' },
                          details: { fr: 'Détails historiques complémentaires.', en: 'Additional historical details.' },
                        },
                      ],
                    },
                  }));
                  flashSaved();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[var(--color-primary)] text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter une date</span>
              </button>
            </div>

            <div className="space-y-4">
              {data.about.timeline.map((ev, idx) => (
                <div key={ev.id} className="p-4 bg-stone-50 border border-stone-200 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={ev.year}
                        onChange={(e) => {
                          const year = e.target.value;
                          updateData((p) => ({
                            ...p,
                            about: {
                              ...p.about,
                              timeline: p.about.timeline.map((tItem, i) =>
                                i === idx ? { ...tItem, year } : tItem
                              ),
                            },
                          }));
                          flashSaved();
                        }}
                        className="w-24 px-2.5 py-1.5 text-sm font-mono-tabular bg-white border border-stone-300"
                        placeholder="Année"
                      />
                      <input
                        type="text"
                        value={ev.decade}
                        onChange={(e) => {
                          const decade = e.target.value;
                          updateData((p) => ({
                            ...p,
                            about: {
                              ...p.about,
                              timeline: p.about.timeline.map((tItem, i) =>
                                i === idx ? { ...tItem, decade } : tItem
                              ),
                            },
                          }));
                          flashSaved();
                        }}
                        className="w-28 px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-stone-300"
                        placeholder="1990s"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updateData((p) => ({
                          ...p,
                          about: {
                            ...p.about,
                            timeline: p.about.timeline.filter((_, i) => i !== idx),
                          },
                        }));
                        flashSaved();
                      }}
                      className="p-1.5 text-stone-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <LocalizedInput
                    label="Titre de l’étape"
                    value={ev.title}
                    onChange={(title) => {
                      updateData((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          timeline: p.about.timeline.map((tItem, i) =>
                            i === idx ? { ...tItem, title } : tItem
                          ),
                        },
                      }));
                      flashSaved();
                    }}
                  />
                  <LocalizedInput
                    label="Résumé"
                    multiline
                    rows={2}
                    value={ev.summary}
                    onChange={(summary) => {
                      updateData((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          timeline: p.about.timeline.map((tItem, i) =>
                            i === idx ? { ...tItem, summary } : tItem
                          ),
                        },
                      }));
                      flashSaved();
                    }}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: ADMISSIONS */}
      {pageTab === 'admissions' && (
        <div className="space-y-8">
          <section className="bg-white border border-stone-200 p-6 space-y-5">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
              En-tête & Bourses Admissions
            </h2>
            <LocalizedInput
              label="Libellé de campagne"
              value={data.admissions.sessionLabel}
              onChange={(sessionLabel) => {
                updateData((p) => ({ ...p, admissions: { ...p.admissions, sessionLabel } }));
                flashSaved();
              }}
            />
            <LocalizedInput
              label="Titre de page Admissions"
              value={data.admissions.heroTitle}
              onChange={(heroTitle) => {
                updateData((p) => ({ ...p, admissions: { ...p.admissions, heroTitle } }));
                flashSaved();
              }}
            />
            <LocalizedInput
              label="Note sur les bourses d’excellence"
              multiline
              rows={3}
              value={data.admissions.scholarshipNote}
              onChange={(scholarshipNote) => {
                updateData((p) => ({ ...p, admissions: { ...p.admissions, scholarshipNote } }));
                flashSaved();
              }}
            />
          </section>

          <section className="bg-white border border-stone-200 p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">
                Questions fréquentes (FAQ)
              </h2>
              <button
                type="button"
                onClick={() => {
                  updateData((p) => ({
                    ...p,
                    admissions: {
                      ...p.admissions,
                      faqs: [
                        ...p.admissions.faqs,
                        {
                          id: `faq-${Date.now()}`,
                          question: { fr: 'Nouvelle question ?', en: 'New question?' },
                          answer: { fr: 'Réponse détaillée.', en: 'Detailed answer.' },
                        },
                      ],
                    },
                  }));
                  flashSaved();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[var(--color-primary)] text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter une FAQ</span>
              </button>
            </div>
            <div className="space-y-4">
              {data.admissions.faqs.map((faq, idx) => (
                <div key={faq.id} className="p-4 bg-stone-50 border border-stone-200 space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        updateData((p) => ({
                          ...p,
                          admissions: {
                            ...p.admissions,
                            faqs: p.admissions.faqs.filter((_, i) => i !== idx),
                          },
                        }));
                        flashSaved();
                      }}
                      className="text-stone-400 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <LocalizedInput
                    label="Question"
                    value={faq.question}
                    onChange={(question) => {
                      updateData((p) => ({
                        ...p,
                        admissions: {
                          ...p.admissions,
                          faqs: p.admissions.faqs.map((f, i) => (i === idx ? { ...f, question } : f)),
                        },
                      }));
                      flashSaved();
                    }}
                  />
                  <LocalizedInput
                    label="Réponse"
                    multiline
                    rows={2}
                    value={faq.answer}
                    onChange={(answer) => {
                      updateData((p) => ({
                        ...p,
                        admissions: {
                          ...p.admissions,
                          faqs: p.admissions.faqs.map((f, i) => (i === idx ? { ...f, answer } : f)),
                        },
                      }));
                      flashSaved();
                    }}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: RESEARCH & CAMPUS */}
      {pageTab === 'research' && (
        <div className="space-y-6 bg-white border border-stone-200 p-6">
          <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
            Recherche & Vie étudiante
          </h2>
          <LocalizedInput
            label="Titre Hero"
            value={data.researchCampus.heroTitle}
            onChange={(heroTitle) => {
              updateData((p) => ({ ...p, researchCampus: { ...p.researchCampus, heroTitle } }));
              flashSaved();
            }}
          />
          <LocalizedInput
            label="Introduction Laboratoires"
            multiline
            rows={2}
            value={data.researchCampus.researchIntro}
            onChange={(researchIntro) => {
              updateData((p) => ({ ...p, researchCampus: { ...p.researchCampus, researchIntro } }));
              flashSaved();
            }}
          />
          <ImageField
            label="Image Hero Recherche & Campus (16:9)"
            value={data.researchCampus.heroImageUrl}
            defaultAspect="16:9"
            onChange={(heroImageUrl) => {
              updateData((p) => ({ ...p, researchCampus: { ...p.researchCampus, heroImageUrl } }));
              flashSaved();
            }}
          />
        </div>
      )}

      {/* TAB 5: LEGAL */}
      {pageTab === 'legal' && (
        <div className="space-y-6 bg-white border border-stone-200 p-6">
          <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
            Mentions légales & Confidentialité
          </h2>
          <LocalizedInput
            label="Contenu Mentions légales"
            multiline
            rows={6}
            value={data.legal.mentionsBody}
            onChange={(mentionsBody) => {
              updateData((p) => ({
                ...p,
                legal: {
                  ...p.legal,
                  mentionsBody,
                  updatedAt: new Date().toISOString().slice(0, 10),
                },
              }));
              flashSaved();
            }}
          />
          <LocalizedInput
            label="Contenu Politique de confidentialité"
            multiline
            rows={6}
            value={data.legal.privacyBody}
            onChange={(privacyBody) => {
              updateData((p) => ({
                ...p,
                legal: {
                  ...p.legal,
                  privacyBody,
                  updatedAt: new Date().toISOString().slice(0, 10),
                },
              }));
              flashSaved();
            }}
          />
        </div>
      )}
    </div>
  );
}
