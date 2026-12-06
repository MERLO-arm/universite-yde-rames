import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { UI_STRINGS } from '../../data/uiStrings';
import { LocalizedInput } from '../../components/admin/LocalizedInput';
import type { AlertItem, AlertSeverity } from '../../types/cms';

export default function AdminAlerts() {
  const { data, updateData } = useSite();
  const [selectedId, setSelectedId] = useState<string | null>(data.alerts[0]?.id ?? null);

  const selected = data.alerts.find((a) => a.id === selectedId) || null;

  const updateAlert = async (id: string, patch: Partial<AlertItem>) => {
    await updateData((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const addAlert = async () => {
    const today = new Date().toISOString().slice(0, 10);
    const nextYear = `${new Date().getFullYear()}-12-31`;
    const newAlert: AlertItem = {
      id: `alert-${Date.now()}`,
      severity: 'info',
      active: false,
      showPopup: false,
      startDate: today,
      endDate: nextYear,
      title: { fr: 'Nouvelle alerte institutionnelle', en: 'New Institutional Alert' },
      message: {
        fr: 'Message d’information destiné à la communauté universitaire.',
        en: 'Information notice for the university community.',
      },
      ctaLabel: { fr: 'En savoir plus', en: 'Learn more' },
      ctaLink: '/actualites',
    };
    await updateData((prev) => ({ ...prev, alerts: [newAlert, ...prev.alerts] }));
    setSelectedId(newAlert.id);
  };

  const removeAlert = async (id: string) => {
    await updateData((prev) => ({ ...prev, alerts: prev.alerts.filter((a) => a.id !== id) }));
    if (selectedId === id) setSelectedId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <p className="text-xs text-stone-500">Administration / Alertes & Bandeaux</p>
          <h1 className="font-serif text-3xl font-semibold text-[var(--color-primary)] mt-1">
            Gestion des alertes publiques
          </h1>
        </div>
        <button
          type="button"
          onClick={addAlert}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Créer une alerte</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Alert List with 1-click toggle */}
        <div className="lg:col-span-5 bg-white border border-stone-200 divide-y divide-stone-200">
          {data.alerts.map((alert) => (
            <div
              key={alert.id}
              onClick={() => setSelectedId(alert.id)}
              className={`p-4 cursor-pointer transition-colors ${
                selectedId === alert.id ? 'bg-stone-100' : 'hover:bg-stone-50'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] text-stone-500 flex items-center gap-2">
                    <span
                      className={
                        alert.severity === 'urgence'
                          ? 'text-red-700 font-semibold'
                          : alert.severity === 'important'
                            ? 'text-[var(--color-accent-dark)] font-semibold'
                            : 'text-stone-600 font-medium'
                      }
                    >
                      {UI_STRINGS.alertSeverity[alert.severity].fr}
                    </span>
                    <span>·</span>
                    <span className="font-mono-tabular">
                      {alert.startDate} → {alert.endDate}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[var(--color-primary)] mt-1 truncate">
                    {alert.title.fr}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateAlert(alert.id, { active: !alert.active });
                  }}
                  className={`px-2.5 py-1 text-[11px] font-semibold border shrink-0 cursor-pointer ${
                    alert.active
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-stone-600 border-stone-300'
                  }`}
                >
                  {alert.active ? 'Active' : 'Inactive'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Selected Alert Form */}
        <div className="lg:col-span-7 bg-white border border-stone-200 p-6">
          {selected ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">
                  Paramètres de l’alerte
                </h2>
                <button
                  type="button"
                  onClick={() => removeAlert(selected.id)}
                  className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Niveau de priorité
                  </label>
                  <select
                    value={selected.severity}
                    onChange={(e) =>
                      updateAlert(selected.id, { severity: e.target.value as AlertSeverity })
                    }
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300"
                  >
                    <option value="info">Information</option>
                    <option value="important">Important</option>
                    <option value="urgence">Urgence</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Date de début
                  </label>
                  <input
                    type="date"
                    value={selected.startDate}
                    onChange={(e) => updateAlert(selected.id, { startDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono-tabular bg-stone-50 border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Date de fin
                  </label>
                  <input
                    type="date"
                    value={selected.endDate}
                    onChange={(e) => updateAlert(selected.id, { endDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono-tabular bg-stone-50 border border-stone-300"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 py-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selected.active}
                    onChange={(e) => updateAlert(selected.id, { active: e.target.checked })}
                  />
                  <span>Activer le bandeau en haut du site public</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selected.showPopup}
                    onChange={(e) => updateAlert(selected.id, { showPopup: e.target.checked })}
                  />
                  <span>Afficher également en fenêtre modale (popup optionnel)</span>
                </label>
              </div>

              <LocalizedInput
                label="Titre de l’alerte"
                value={selected.title}
                onChange={(title) => updateAlert(selected.id, { title })}
              />
              <LocalizedInput
                label="Message détaillé"
                multiline
                rows={3}
                value={selected.message}
                onChange={(message) => updateAlert(selected.id, { message })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LocalizedInput
                  label="Texte du lien (optionnel)"
                  value={selected.ctaLabel || { fr: '', en: '' }}
                  onChange={(ctaLabel) => updateAlert(selected.id, { ctaLabel })}
                />
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Route cible (ex: /admissions)
                  </label>
                  <input
                    type="text"
                    value={selected.ctaLink || ''}
                    onChange={(e) => updateAlert(selected.id, { ctaLink: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono-tabular bg-white border border-stone-300 mt-5"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-stone-500">
              Sélectionnez ou créez une alerte pour la configurer.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
