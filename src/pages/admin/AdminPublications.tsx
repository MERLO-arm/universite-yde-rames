import { useState } from 'react';
import { Eye, Plus, Save, Trash2, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { UI_STRINGS } from '../../data/uiStrings';
import { INSTITUTIONAL_IMAGES } from '../../assets/institutionalImages';
import { LocalizedInput } from '../../components/admin/LocalizedInput';
import { ImageField } from '../../components/admin/ImageField';
import { SafeImage } from '../../components/common/SafeImage';
import { sanitizeUrl } from '../../utils/sanitizeUrl';
import type { Language, Publication, PublicationStatus, PublicationTemplate } from '../../types/cms';

const TEMPLATES: PublicationTemplate[] = ['news', 'event', 'communique', 'call', 'results'];

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `publication-${Date.now()}`
  );
}

function createEmptyPublication(template: PublicationTemplate): Publication {
  const today = new Date().toISOString().slice(0, 10);
  const base: Publication = {
    id: `pub-${Date.now()}`,
    slug: `nouvelle-publication-${Date.now()}`,
    template,
    status: 'draft',
    featured: false,
    publishedAt: today,
    author: 'Direction de la Communication',
    title: { fr: '', en: '' },
    excerpt: { fr: '', en: '' },
    body: { fr: '', en: '' },
    imageUrl: INSTITUTIONAL_IMAGES.campusHero,
    imageAlt: { fr: 'Campus de Yaoundé', en: 'Yaoundé Campus' },
  };

  if (template === 'event') {
    base.eventMeta = {
      startDate: today,
      time: '09h00 – 17h00',
      location: { fr: 'Grand Amphithéâtre, Yaoundé', en: 'Grand Auditorium, Yaoundé' },
      organizer: { fr: 'Rectorat', en: 'Office of the Rector' },
    };
  } else if (template === 'communique') {
    base.communiqueMeta = {
      referenceNumber: `N° ${new Date().getFullYear()}-001/ULY/REC`,
      signatory: 'Pr. Emmanuel Nkoa Biloa',
      signatoryTitle: { fr: 'Le Recteur', en: 'The Rector' },
      effectiveDate: today,
    };
  } else if (template === 'call') {
    base.callMeta = {
      deadline: today,
      targetAudience: { fr: 'Candidats Master / Doctorat', en: 'Graduate / Doctoral Candidates' },
      fundingOrSlots: { fr: '10 places / bourses', en: '10 slots / fellowships' },
      submissionEmail: 'admissions@uly-yaounde.cm',
    };
  } else if (template === 'results') {
    base.resultsMeta = {
      session: { fr: 'Session 2026', en: '2026 Session' },
      facultyName: { fr: 'Faculté des Sciences & Ingénierie', en: 'Faculty of Sciences & Engineering' },
      totalAdmitted: 1,
      entries: [
        { candidateCode: 'ULY-26-0901', candidateName: 'CANDIDAT Exemple (fictif)', program: 'Licence 1', mention: 'Admis' },
      ],
    };
  }

  return base;
}

export default function AdminPublications() {
  const { data, updateData } = useSite();
  const [filterTemplate, setFilterTemplate] = useState<'ALL' | PublicationTemplate>('ALL');
  const [editing, setEditing] = useState<Publication | null>(null);
  const [previewLang, setPreviewLang] = useState<Language>('fr');
  const [showPreview, setShowPreview] = useState(true);

  const filtered = data.publications.filter((p) =>
    filterTemplate === 'ALL' ? true : p.template === filterTemplate
  );

  const handleSave = async () => {
    if (!editing) return;
    const finalPub: Publication = {
      ...editing,
      slug: editing.slug.trim() || slugify(editing.title.fr || editing.title.en),
      imageUrl: sanitizeUrl(editing.imageUrl),
      eventMeta: editing.eventMeta
        ? {
            ...editing.eventMeta,
            registrationUrl: sanitizeUrl(editing.eventMeta.registrationUrl, { allowMailtoTel: true }) || undefined,
          }
        : undefined,
    };
    const res = await updateData((prev) => {
      const exists = prev.publications.some((p) => p.id === finalPub.id);
      return {
        ...prev,
        publications: exists
          ? prev.publications.map((p) => (p.id === finalPub.id ? finalPub : p))
          : [finalPub, ...prev.publications],
      };
    });
    if (res.ok) {
      setEditing(null);
    }
  };

  const handleDelete = async (id: string) => {
    await updateData((prev) => ({
      ...prev,
      publications: prev.publications.filter((p) => p.id !== id),
    }));
  };

  const switchTemplate = (tpl: PublicationTemplate) => {
    if (!editing) return;
    const defaults = createEmptyPublication(tpl);
    setEditing({
      ...editing,
      template: tpl,
      eventMeta: tpl === 'event' ? editing.eventMeta || defaults.eventMeta : undefined,
      communiqueMeta:
        tpl === 'communique' ? editing.communiqueMeta || defaults.communiqueMeta : undefined,
      callMeta: tpl === 'call' ? editing.callMeta || defaults.callMeta : undefined,
      resultsMeta: tpl === 'results' ? editing.resultsMeta || defaults.resultsMeta : undefined,
    });
  };

  if (editing) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200">
          <div>
            <p className="text-xs text-stone-500">Publications / Édition</p>
            <h1 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">
              {UI_STRINGS.templates[editing.template].fr}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-stone-300 text-stone-700 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{showPreview ? 'Masquer aperçu' : 'Aperçu en direct'}</span>
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-stone-300 bg-white text-stone-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Annuler</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Enregistrer la publication</span>
            </button>
          </div>
        </div>

        <div className={`grid grid-cols-1 ${showPreview ? 'xl:grid-cols-12' : ''} gap-6 items-start`}>
          {/* Form Column */}
          <div className={`${showPreview ? 'xl:col-span-7' : ''} bg-white border border-stone-200 p-6 space-y-5`}>
            {/* Template & Status Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-stone-200">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Modèle (Template)
                </label>
                <select
                  value={editing.template}
                  onChange={(e) => switchTemplate(e.target.value as PublicationTemplate)}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300"
                >
                  {TEMPLATES.map((tpl) => (
                    <option key={tpl} value={tpl}>
                      {UI_STRINGS.templates[tpl].fr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Statut</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as PublicationStatus })
                  }
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300"
                >
                  <option value="draft">Brouillon</option>
                  <option value="scheduled">Planifié</option>
                  <option value="published">Publié</option>
                  <option value="archived">Archivé</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {editing.status === 'scheduled' ? 'Date planifiée' : 'Date de publication'}
                </label>
                <input
                  type="date"
                  value={editing.status === 'scheduled' ? editing.scheduledFor || editing.publishedAt : editing.publishedAt}
                  onChange={(e) =>
                    setEditing(
                      editing.status === 'scheduled'
                        ? { ...editing, scheduledFor: e.target.value }
                        : { ...editing, publishedAt: e.target.value }
                    )
                  }
                  className="w-full px-3 py-2 text-xs font-mono-tabular bg-stone-50 border border-stone-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Auteur / Service</label>
                <input
                  type="text"
                  value={editing.author}
                  onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-300"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  />
                  <span>Mettre « À la une » sur la page d’accueil</span>
                </label>
              </div>
            </div>

            <LocalizedInput
              label="Titre de la publication"
              value={editing.title}
              onChange={(title) =>
                setEditing({
                  ...editing,
                  title,
                  slug: editing.slug.startsWith('nouvelle-publication-')
                    ? slugify(title.fr || title.en)
                    : editing.slug,
                })
              }
            />
            <LocalizedInput
              label="Chapô / Résumé"
              multiline
              rows={2}
              value={editing.excerpt}
              onChange={(excerpt) => setEditing({ ...editing, excerpt })}
            />
            <LocalizedInput
              label="Contenu complet (séparez les paragraphes par une ligne vide)"
              multiline
              rows={6}
              value={editing.body}
              onChange={(body) => setEditing({ ...editing, body })}
            />

            {/* TEMPLATE-SPECIFIC DEDICATED FIELDS */}
            {editing.template === 'event' && editing.eventMeta && (
              <div className="p-4 bg-stone-50 border border-stone-200 space-y-4">
                <div className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider">
                  Champs dédiés : Événement
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">Date début</label>
                    <input
                      type="date"
                      value={editing.eventMeta.startDate}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          eventMeta: { ...editing.eventMeta!, startDate: e.target.value },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">Date fin (optionnel)</label>
                    <input
                      type="date"
                      value={editing.eventMeta.endDate || ''}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          eventMeta: { ...editing.eventMeta!, endDate: e.target.value },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">Horaires</label>
                    <input
                      type="text"
                      value={editing.eventMeta.time}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          eventMeta: { ...editing.eventMeta!, time: e.target.value },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300"
                    />
                  </div>
                </div>
                <LocalizedInput
                  label="Lieu"
                  value={editing.eventMeta.location}
                  onChange={(location) =>
                    setEditing({ ...editing, eventMeta: { ...editing.eventMeta!, location } })
                  }
                />
                <LocalizedInput
                  label="Organisateur"
                  value={editing.eventMeta.organizer}
                  onChange={(organizer) =>
                    setEditing({ ...editing, eventMeta: { ...editing.eventMeta!, organizer } })
                  }
                />
              </div>
            )}

            {editing.template === 'communique' && editing.communiqueMeta && (
              <div className="p-4 bg-stone-50 border border-stone-200 space-y-4">
                <div className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider">
                  Champs dédiés : Communiqué officiel
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">N° de référence</label>
                    <input
                      type="text"
                      value={editing.communiqueMeta.referenceNumber}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          communiqueMeta: {
                            ...editing.communiqueMeta!,
                            referenceNumber: e.target.value,
                          },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-stone-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">Signataire</label>
                    <input
                      type="text"
                      value={editing.communiqueMeta.signatory}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          communiqueMeta: {
                            ...editing.communiqueMeta!,
                            signatory: e.target.value,
                          },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">Date d’effet</label>
                    <input
                      type="date"
                      value={editing.communiqueMeta.effectiveDate}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          communiqueMeta: {
                            ...editing.communiqueMeta!,
                            effectiveDate: e.target.value,
                          },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300"
                    />
                  </div>
                </div>
                <LocalizedInput
                  label="Qualité du signataire"
                  value={editing.communiqueMeta.signatoryTitle}
                  onChange={(signatoryTitle) =>
                    setEditing({
                      ...editing,
                      communiqueMeta: { ...editing.communiqueMeta!, signatoryTitle },
                    })
                  }
                />
              </div>
            )}

            {editing.template === 'call' && editing.callMeta && (
              <div className="p-4 bg-stone-50 border border-stone-200 space-y-4">
                <div className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider">
                  Champs dédiés : Appel à candidatures
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">Date limite</label>
                    <input
                      type="date"
                      value={editing.callMeta.deadline}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          callMeta: { ...editing.callMeta!, deadline: e.target.value },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-stone-600 mb-1">E-mail de dépôt</label>
                    <input
                      type="email"
                      value={editing.callMeta.submissionEmail}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          callMeta: { ...editing.callMeta!, submissionEmail: e.target.value },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300"
                    />
                  </div>
                </div>
                <LocalizedInput
                  label="Public éligible"
                  value={editing.callMeta.targetAudience}
                  onChange={(targetAudience) =>
                    setEditing({ ...editing, callMeta: { ...editing.callMeta!, targetAudience } })
                  }
                />
                <LocalizedInput
                  label="Dotation / Nombre de places"
                  value={editing.callMeta.fundingOrSlots}
                  onChange={(fundingOrSlots) =>
                    setEditing({ ...editing, callMeta: { ...editing.callMeta!, fundingOrSlots } })
                  }
                />
              </div>
            )}

            {editing.template === 'results' && editing.resultsMeta && (
              <div className="p-4 bg-stone-50 border border-stone-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider">
                    Champs dédiés : Résultats / Admission
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        resultsMeta: {
                          ...editing.resultsMeta!,
                          totalAdmitted: editing.resultsMeta!.entries.length + 1,
                          entries: [
                            ...editing.resultsMeta!.entries,
                            {
                              candidateCode: `ULY-26-0${editing.resultsMeta!.entries.length + 300}`,
                              candidateName: 'NOUVEAU Candidat (fictif)',
                              program: 'Master 1',
                              mention: 'Bien',
                            },
                          ],
                        },
                      })
                    }
                    className="text-xs font-semibold text-[var(--color-primary)] underline cursor-pointer"
                  >
                    + Ajouter un admis
                  </button>
                </div>
                <LocalizedInput
                  label="Session"
                  value={editing.resultsMeta.session}
                  onChange={(session) =>
                    setEditing({
                      ...editing,
                      resultsMeta: { ...editing.resultsMeta!, session },
                    })
                  }
                />
                <LocalizedInput
                  label="Faculté / Jury"
                  value={editing.resultsMeta.facultyName}
                  onChange={(facultyName) =>
                    setEditing({
                      ...editing,
                      resultsMeta: { ...editing.resultsMeta!, facultyName },
                    })
                  }
                />
                <div className="space-y-2">
                  {editing.resultsMeta.entries.map((entry, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={entry.candidateCode}
                        onChange={(e) => {
                          const entries = editing.resultsMeta!.entries.map((item, i) =>
                            i === idx ? { ...item, candidateCode: e.target.value } : item
                          );
                          setEditing({
                            ...editing,
                            resultsMeta: { ...editing.resultsMeta!, entries },
                          });
                        }}
                        className="col-span-3 px-2 py-1.5 text-xs font-mono-tabular bg-white border border-stone-300"
                      />
                      <input
                        type="text"
                        value={entry.candidateName}
                        onChange={(e) => {
                          const entries = editing.resultsMeta!.entries.map((item, i) =>
                            i === idx ? { ...item, candidateName: e.target.value } : item
                          );
                          setEditing({
                            ...editing,
                            resultsMeta: { ...editing.resultsMeta!, entries },
                          });
                        }}
                        className="col-span-4 px-2 py-1.5 text-xs bg-white border border-stone-300"
                      />
                      <input
                        type="text"
                        value={entry.mention}
                        onChange={(e) => {
                          const entries = editing.resultsMeta!.entries.map((item, i) =>
                            i === idx ? { ...item, mention: e.target.value } : item
                          );
                          setEditing({
                            ...editing,
                            resultsMeta: { ...editing.resultsMeta!, entries },
                          });
                        }}
                        className="col-span-4 px-2 py-1.5 text-xs bg-white border border-stone-300"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const entries = editing.resultsMeta!.entries.filter((_, i) => i !== idx);
                          setEditing({
                            ...editing,
                            resultsMeta: {
                              ...editing.resultsMeta!,
                              totalAdmitted: entries.length,
                              entries,
                            },
                          });
                        }}
                        className="col-span-1 text-stone-400 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <ImageField
              label="Image de couverture"
              value={editing.imageUrl}
              defaultAspect="16:9"
              onChange={(imageUrl) => setEditing({ ...editing, imageUrl })}
            />
          </div>

          {/* Live Split-Screen Preview */}
          {showPreview && (
            <div className="xl:col-span-5 bg-[var(--color-surface)] border border-stone-300 p-6 sticky top-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-300">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Aperçu en direct
                </span>
                <div className="flex items-center gap-1">
                  {(['fr', 'en'] as Language[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setPreviewLang(l)}
                      className={`px-2 py-0.5 text-[11px] font-semibold uppercase cursor-pointer ${
                        previewLang === l
                          ? 'bg-[var(--color-primary)] text-white'
                          : 'bg-white border border-stone-300 text-stone-600'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-xs text-stone-500 flex items-center gap-2">
                <span className="font-semibold text-[var(--color-accent-dark)]">
                  {UI_STRINGS.templates[editing.template][previewLang]}
                </span>
                <span>·</span>
                <span className="font-mono-tabular">{editing.publishedAt}</span>
                <span>·</span>
                <span>{UI_STRINGS.statuses[editing.status][previewLang]}</span>
              </div>

              <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)] leading-snug">
                {editing.title[previewLang] || '(Titre non saisi)'}
              </h2>

              <p className="text-sm text-stone-600 leading-relaxed">
                {editing.excerpt[previewLang] || '(Chapô / résumé)'}
              </p>

              {editing.template === 'communique' && editing.communiqueMeta && (
                <div className="p-3 bg-white border border-stone-200 text-xs">
                  <div className="font-mono-tabular font-semibold text-[var(--color-primary)]">
                    {editing.communiqueMeta.referenceNumber}
                  </div>
                  <div className="text-stone-600 mt-1">
                    {editing.communiqueMeta.signatory} · {editing.communiqueMeta.signatoryTitle[previewLang]}
                  </div>
                </div>
              )}

              {editing.template === 'event' && editing.eventMeta && (
                <div className="p-3 bg-white border border-stone-200 text-xs space-y-1">
                  <div className="font-mono-tabular font-semibold text-[var(--color-primary)]">
                    {editing.eventMeta.startDate} · {editing.eventMeta.time}
                  </div>
                  <div className="text-stone-600">{editing.eventMeta.location[previewLang]}</div>
                </div>
              )}

              {editing.template === 'call' && editing.callMeta && (
                <div className="p-3 bg-white border border-stone-200 text-xs space-y-1">
                  <div className="font-semibold text-red-800">
                    Limite : {editing.callMeta.deadline}
                  </div>
                  <div className="text-stone-700">{editing.callMeta.fundingOrSlots[previewLang]}</div>
                </div>
              )}

              {editing.imageUrl && (
                <div className="aspect-[16/9] overflow-hidden bg-stone-200">
                  <SafeImage
                    src={editing.imageUrl}
                    alt={editing.title[previewLang] || 'Preview'}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="text-xs text-stone-700 leading-relaxed whitespace-pre-line">
                {editing.body[previewLang] || '(Corps de la publication)'}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <p className="text-xs text-stone-500">Administration / Publications</p>
          <h1 className="font-serif text-3xl font-semibold text-[var(--color-primary)] mt-1">
            Publications & Templates officiels
          </h1>
        </div>
      </div>

      {/* Create From Template Quick Strip */}
      <div className="bg-white border border-stone-200 p-5">
        <div className="text-xs font-semibold text-stone-600 mb-3">
          Créer une publication à partir d’un modèle dédié :
        </div>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl}
              type="button"
              onClick={() => setEditing(createEmptyPublication(tpl))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{UI_STRINGS.templates[tpl].fr}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-1 p-1 bg-white border border-stone-200">
        {(['ALL', ...TEMPLATES] as Array<'ALL' | PublicationTemplate>).map((tpl) => (
          <button
            key={tpl}
            type="button"
            onClick={() => setFilterTemplate(tpl)}
            className={`px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
              filterTemplate === tpl
                ? 'bg-[var(--color-primary)] text-white'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            {tpl === 'ALL' ? `Toutes (${data.publications.length})` : UI_STRINGS.templates[tpl].fr}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-stone-200 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[680px]">
          <thead>
            <tr className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500 bg-stone-50">
              <th className="py-3 px-4 font-semibold">Titre</th>
              <th className="py-3 px-4 font-semibold">Modèle</th>
              <th className="py-3 px-4 font-semibold">Statut</th>
              <th className="py-3 px-4 font-semibold">Date</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {filtered.map((pub) => (
              <tr key={pub.id} className="hover:bg-stone-50">
                <td className="py-3.5 px-4 font-medium text-[var(--color-primary)] max-w-md truncate">
                  {pub.title.fr}
                </td>
                <td className="py-3.5 px-4 text-xs text-[var(--color-accent-dark)] font-medium whitespace-nowrap">
                  {UI_STRINGS.templates[pub.template].fr}
                </td>
                <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                  <span
                    className={
                      pub.status === 'published'
                        ? 'text-emerald-700 font-semibold'
                        : pub.status === 'scheduled'
                          ? 'text-amber-700 font-semibold'
                          : 'text-stone-500'
                    }
                  >
                    {UI_STRINGS.statuses[pub.status].fr}
                  </span>
                </td>
                <td className="py-3.5 px-4 font-mono-tabular text-xs text-stone-600 whitespace-nowrap">
                  {pub.publishedAt}
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-3">
                  <button
                    type="button"
                    onClick={() => setEditing(pub)}
                    className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(pub.id)}
                    className="text-xs text-stone-400 hover:text-red-700 cursor-pointer"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
