import { Lock, RotateCcw } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { LocalizedInput } from '../../components/admin/LocalizedInput';
import { ImageField } from '../../components/admin/ImageField';

const COLOR_PRESETS = [
  {
    name: 'Bleu Nuit & Or Doux (Défaut)',
    primary: '#0B1D3A',
    primaryLight: '#17335E',
    accent: '#B8924A',
    accentDark: '#8D6B2A',
    surface: '#F8F6F1',
  },
  {
    name: 'Ardoise Académique & Bronze',
    primary: '#162336',
    primaryLight: '#253956',
    accent: '#A9844F',
    accentDark: '#7C5D30',
    surface: '#F7F5F0',
  },
  {
    name: 'Vert Forêt & Or Classique',
    primary: '#102A24',
    primaryLight: '#1B4339',
    accent: '#C29B52',
    accentDark: '#8E6D2F',
    surface: '#F8F7F2',
  },
];

export default function AdminSettings() {
  const { data, updateData, authUser } = useSite();
  const isReadOnly = authUser?.role !== 'admin';
  const { settings } = data;

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-stone-200">
        <p className="text-xs text-stone-500">Administration / Réglages généraux & SEO</p>
        <h1 className="font-serif text-3xl font-semibold text-[var(--color-primary)] mt-1">
          Identité, Couleurs CSS, Coordonnées & SEO
        </h1>
      </div>

      {isReadOnly && (
        <div className="p-4 bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-center gap-2.5">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Vous êtes connecté avec le rôle <strong>Éditeur</strong>. Les réglages système (nom de
            l’université, palette de couleurs, SEO, bandeau de démonstration) sont protégés côté base
            de données et réservés au rôle <strong>Administrateur</strong>.
          </span>
        </div>
      )}

      {/* Identity */}
      <section className="bg-white border border-stone-200 p-6 space-y-5">
        <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
          Identité de l’institution
        </h2>
        <div className="p-4 bg-stone-50 border border-stone-200 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[var(--color-primary)]">
              Bandeau public « Contenu de démonstration »
            </div>
            <p className="text-[11px] text-stone-600 mt-0.5">
              Désactivez cette option lors de la mise en ligne officielle avec les contenus définitifs.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer shrink-0">
            <input
              type="checkbox"
              disabled={isReadOnly}
              checked={Boolean(settings.isDemo)}
              onChange={(e) =>
                updateData((p) => ({
                  ...p,
                  settings: { ...p.settings, isDemo: e.target.checked },
                }))
              }
            />
            <span>{settings.isDemo ? 'Actif' : 'Désactivé'}</span>
          </label>
        </div>
        <LocalizedInput
          label="Nom officiel de l’Université (appliqué immédiatement partout sur le site)"
          disabled={isReadOnly}
          value={settings.name}
          onChange={(name) =>
            updateData((p) => ({ ...p, settings: { ...p.settings, name } }))
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Sigle / Acronyme</label>
            <input
              type="text"
              disabled={isReadOnly}
              value={settings.shortName}
              onChange={(e) =>
                updateData((p) => ({
                  ...p,
                  settings: { ...p.settings, shortName: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-stone-300 disabled:bg-stone-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Année de fondation
            </label>
            <input
              type="number"
              disabled={isReadOnly}
              value={settings.foundedYear}
              onChange={(e) =>
                updateData((p) => ({
                  ...p,
                  settings: { ...p.settings, foundedYear: Number(e.target.value) || 1978 },
                }))
              }
              className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-stone-300 disabled:bg-stone-100"
            />
          </div>
        </div>
        <LocalizedInput
          label="Devise institutionnelle"
          disabled={isReadOnly}
          value={settings.motto}
          onChange={(motto) =>
            updateData((p) => ({ ...p, settings: { ...p.settings, motto } }))
          }
        />
        <ImageField
          label="Logo personnalisé (laisser vide pour le blason SVG par défaut)"
          disabled={isReadOnly}
          value={settings.logoUrl}
          defaultAspect="1:1"
          onChange={(logoUrl) =>
            updateData((p) => ({ ...p, settings: { ...p.settings, logoUrl } }))
          }
        />
      </section>

      {/* CSS Palette Customizer */}
      <section className="bg-white border border-stone-200 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">
              Palette chromatique (Variables CSS en direct)
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Chaque changement met à jour les variables CSS du thème public immédiatement.
            </p>
          </div>
          {!isReadOnly && (
            <button
              type="button"
              onClick={() =>
                updateData((p) => ({
                  ...p,
                  settings: { ...p.settings, colors: { ...COLOR_PRESETS[0] } },
                }))
              }
              className="inline-flex items-center gap-1 text-xs text-stone-600 hover:text-[var(--color-primary)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Palette par défaut</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              disabled={isReadOnly}
              onClick={() =>
                updateData((p) => ({
                  ...p,
                  settings: {
                    ...p.settings,
                    colors: {
                      primary: preset.primary,
                      primaryLight: preset.primaryLight,
                      accent: preset.accent,
                      accentDark: preset.accentDark,
                      surface: preset.surface,
                    },
                  },
                }))
              }
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs border border-stone-300 bg-stone-50 hover:border-[var(--color-primary)] disabled:opacity-50 cursor-pointer"
            >
              <span className="w-3.5 h-3.5 border border-black/15" style={{ backgroundColor: preset.primary }} />
              <span className="w-3.5 h-3.5 border border-black/15" style={{ backgroundColor: preset.accent }} />
              <span>{preset.name}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(
            [
              { key: 'primary', label: 'Primaire (Bleu nuit)' },
              { key: 'primaryLight', label: 'Primaire survol' },
              { key: 'accent', label: 'Accent (Or doux)' },
              { key: 'surface', label: 'Fond (Blanc cassé)' },
            ] as const
          ).map((field) => (
            <div key={field.key} className="p-3 border border-stone-200 bg-stone-50 space-y-2">
              <label className="block text-xs font-semibold text-stone-700">{field.label}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  disabled={isReadOnly}
                  value={settings.colors[field.key]}
                  onChange={(e) =>
                    updateData((p) => ({
                      ...p,
                      settings: {
                        ...p.settings,
                        colors: { ...p.settings.colors, [field.key]: e.target.value },
                      },
                    }))
                  }
                  className="w-9 h-9 border border-stone-300 cursor-pointer disabled:opacity-50"
                />
                <input
                  type="text"
                  disabled={isReadOnly}
                  value={settings.colors[field.key]}
                  onChange={(e) =>
                    updateData((p) => ({
                      ...p,
                      settings: {
                        ...p.settings,
                        colors: { ...p.settings.colors, [field.key]: e.target.value },
                      },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-stone-300 disabled:bg-stone-100"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Social */}
      <section className="bg-white border border-stone-200 p-6 space-y-5">
        <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
          Coordonnées & Réseaux sociaux
        </h2>
        <LocalizedInput
          label="Adresse du campus"
          disabled={isReadOnly}
          value={settings.contact.address}
          onChange={(address) =>
            updateData((p) => ({
              ...p,
              settings: { ...p.settings, contact: { ...p.settings.contact, address } },
            }))
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Téléphone standard</label>
            <input
              type="text"
              disabled={isReadOnly}
              value={settings.contact.phone}
              onChange={(e) =>
                updateData((p) => ({
                  ...p,
                  settings: {
                    ...p.settings,
                    contact: { ...p.settings.contact, phone: e.target.value },
                  },
                }))
              }
              className="w-full px-3 py-2 text-xs font-mono-tabular bg-white border border-stone-300 disabled:bg-stone-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">E-mail Rectorat</label>
            <input
              type="email"
              disabled={isReadOnly}
              value={settings.contact.email}
              onChange={(e) =>
                updateData((p) => ({
                  ...p,
                  settings: {
                    ...p.settings,
                    contact: { ...p.settings.contact, email: e.target.value },
                  },
                }))
              }
              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 disabled:bg-stone-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">E-mail Admissions</label>
            <input
              type="email"
              disabled={isReadOnly}
              value={settings.contact.admissionsEmail}
              onChange={(e) =>
                updateData((p) => ({
                  ...p,
                  settings: {
                    ...p.settings,
                    contact: { ...p.settings.contact, admissionsEmail: e.target.value },
                  },
                }))
              }
              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 disabled:bg-stone-100"
            />
          </div>
        </div>
      </section>

      {/* Per-Page SEO */}
      <section className="bg-white border border-stone-200 p-6 space-y-5">
        <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
          Référencement SEO & Open Graph par page
        </h2>
        <div className="space-y-4">
          {settings.seo.map((entry, idx) => (
            <div key={entry.route} className="p-4 bg-stone-50 border border-stone-200 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--color-primary)]">{entry.label.fr}</span>
                <span className="font-mono-tabular text-stone-500">{entry.route}</span>
              </div>
              <LocalizedInput
                label="Balise <title> / og:title"
                disabled={isReadOnly}
                value={entry.title}
                onChange={(title) =>
                  updateData((p) => ({
                    ...p,
                    settings: {
                      ...p.settings,
                      seo: p.settings.seo.map((s, i) => (i === idx ? { ...s, title } : s)),
                    },
                  }))
                }
              />
              <LocalizedInput
                label="Meta description / og:description"
                multiline
                rows={2}
                disabled={isReadOnly}
                value={entry.description}
                onChange={(description) =>
                  updateData((p) => ({
                    ...p,
                    settings: {
                      ...p.settings,
                      seo: p.settings.seo.map((s, i) => (i === idx ? { ...s, description } : s)),
                    },
                  }))
                }
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
