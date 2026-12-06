import { useState } from 'react';
import { ArrowRight, Check, Mail, Trash2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { UI_STRINGS } from '../../data/uiStrings';
import type { AdminSection } from './AdminShell';

type MessageFilter = 'all' | 'unread' | 'contact' | 'admissions';

export default function AdminDashboard({
  onNavigate,
}: {
  onNavigate: (section: AdminSection) => void;
}) {
  const { data, updateData, authUser } = useSite();
  const [msgFilter, setMsgFilter] = useState<MessageFilter>('all');

  const publishedCount = data.publications.filter((p) => p.status === 'published').length;
  const draftCount = data.publications.filter((p) => p.status !== 'published').length;
  const activeAlertsCount = data.alerts.filter((a) => a.active).length;
  const unreadMessages = data.messages.filter((m) => !m.read).length;

  const filteredMessages = data.messages.filter((m) => {
    if (msgFilter === 'unread') return !m.read;
    if (msgFilter === 'contact') return m.source === 'contact';
    if (msgFilter === 'admissions') return m.source === 'admissions';
    return true;
  });

  const markMessageRead = async (id: string) => {
    await updateData((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === id ? { ...m, read: true } : m)),
    }));
  };

  const deleteMessage = async (id: string) => {
    await updateData((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== id),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <p className="text-xs text-stone-500">Administration / Tableau de bord</p>
          <h1 className="font-serif text-3xl font-semibold text-[var(--color-primary)] mt-1">
            Bonjour, {authUser?.name}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('publications')}
            className="px-4 py-2 text-xs font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] cursor-pointer whitespace-nowrap"
          >
            + Nouvelle publication
          </button>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className="px-4 py-2 text-xs font-medium bg-white border border-stone-300 text-stone-700 hover:border-[var(--color-primary)] cursor-pointer whitespace-nowrap"
          >
            Gérer les alertes
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          {
            label: 'Publications publiées',
            value: publishedCount,
            sub: `${draftCount} brouillon(s) / planifié(s)`,
            target: 'publications' as AdminSection,
          },
          {
            label: 'Formations actives',
            value: data.programs.length,
            sub: `${data.faculties.length} facultés`,
            target: 'academics' as AdminSection,
          },
          {
            label: 'Alertes actives',
            value: activeAlertsCount,
            sub: `${data.alerts.length} au total`,
            target: 'alerts' as AdminSection,
          },
          {
            label: 'Fichiers médias',
            value: data.media.length,
            sub: 'Images & recadrages',
            target: 'media' as AdminSection,
          },
          {
            label: 'Messages reçus',
            value: data.messages.length,
            sub: `${unreadMessages} non lu(s)`,
            target: 'dashboard' as AdminSection,
          },
        ].map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onNavigate(kpi.target)}
            className="text-left bg-white border border-stone-200 p-5 hover:border-[var(--color-accent)] transition-colors cursor-pointer"
          >
            <div className="text-xs text-stone-500">{kpi.label}</div>
            <div className="font-mono-tabular text-3xl font-semibold text-[var(--color-primary)] mt-2">
              {kpi.value}
            </div>
            <div className="text-[11px] text-stone-500 mt-1">{kpi.sub}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Latest Publications */}
        <div className="lg:col-span-7 bg-white border border-stone-200">
          <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">
              Dernières publications
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('publications')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
            >
              <span>Tout gérer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-stone-200">
            {data.publications.slice(0, 6).map((pub) => (
              <div key={pub.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-stone-500">
                    <span className="font-semibold text-[var(--color-accent-dark)]">
                      {UI_STRINGS.templates[pub.template].fr}
                    </span>
                    <span>·</span>
                    <span className="font-mono-tabular">{pub.publishedAt}</span>
                    <span>·</span>
                    <span
                      className={
                        pub.status === 'published'
                          ? 'text-emerald-700 font-medium'
                          : pub.status === 'scheduled'
                            ? 'text-amber-700 font-medium'
                            : 'text-stone-500'
                      }
                    >
                      {UI_STRINGS.statuses[pub.status].fr}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-stone-900 truncate mt-0.5">
                    {pub.title.fr}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Public Form Messages Inbox */}
        <div className="lg:col-span-5 bg-white border border-stone-200">
          <div className="px-6 py-4 border-b border-stone-200 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">
                Demandes reçues ({data.messages.length})
              </h2>
              <Mail className="w-4 h-4 text-stone-400" />
            </div>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: 'Tous' },
                  { id: 'unread', label: `Non lus (${unreadMessages})` },
                  { id: 'contact', label: 'Contact' },
                  { id: 'admissions', label: 'Admissions' },
                ] as Array<{ id: MessageFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMsgFilter(tab.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                    msgFilter === tab.id
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          {filteredMessages.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500">
              Aucun message dans cette vue.
            </div>
          ) : (
            <div className="divide-y divide-stone-200 max-h-[420px] overflow-y-auto">
              {filteredMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-5 ${msg.read ? 'bg-white' : 'bg-stone-50'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-stone-500">
                        <span className="font-semibold text-[var(--color-accent-dark)] uppercase">
                          {msg.source === 'admissions' ? 'Admissions' : 'Contact'}
                        </span>
                        {' · '}
                        {new Date(msg.createdAt).toLocaleDateString('fr-FR')}
                        {!msg.read && ' · Non lu'}
                      </div>
                      <div className="text-sm font-semibold text-[var(--color-primary)] mt-0.5">
                        {msg.fullName}
                      </div>
                      <div className="text-xs text-stone-600">{msg.email}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      {!msg.read && (
                        <button
                          type="button"
                          onClick={() => markMessageRead(msg.id)}
                          title="Marquer comme lu"
                          aria-label="Marquer comme lu"
                          className="p-1.5 text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {authUser?.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => deleteMessage(msg.id)}
                          title="Supprimer (Administrateur)"
                          aria-label="Supprimer ce message"
                          className="p-1.5 text-stone-400 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-xs font-medium text-stone-800 mt-2">{msg.subject}</div>
                  <p className="text-xs text-stone-600 mt-1 leading-relaxed">{msg.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-stone-200 p-6">
        <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">
          Actions rapides
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            {
              title: 'Réordonner l’Accueil',
              desc: 'Glisser-déposer les sections de la page d’accueil',
              target: 'editor' as AdminSection,
            },
            {
              title: 'Publier un communiqué',
              desc: 'Utiliser un des 5 templates officiels avec aperçu',
              target: 'publications' as AdminSection,
            },
            {
              title: 'Gérer les formations',
              desc: 'Ajouter un parcours Licence, Master ou Doctorat',
              target: 'academics' as AdminSection,
            },
            {
              title: 'Personnaliser le thème',
              desc: 'Modifier le nom, les couleurs CSS et le SEO',
              target: 'settings' as AdminSection,
            },
          ].map((act) => (
            <button
              key={act.title}
              type="button"
              onClick={() => onNavigate(act.target)}
              className="text-left p-4 border border-stone-200 hover:border-[var(--color-primary)] transition-colors cursor-pointer"
            >
              <div className="font-semibold text-[var(--color-primary)]">{act.title}</div>
              <div className="text-stone-500 mt-1">{act.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
