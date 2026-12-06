import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  ExternalLink,
  FileEdit,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  RotateCcw,
  Settings,
  X,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { UniversityCrest } from '../../components/common/UniversityCrest';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';
import AdminSiteEditor from './AdminSiteEditor';
import AdminPublications from './AdminPublications';
import AdminAlerts from './AdminAlerts';
import AdminMedia from './AdminMedia';
import AdminAcademics from './AdminAcademics';
import AdminSettings from './AdminSettings';

export type AdminSection =
  | 'dashboard'
  | 'editor'
  | 'publications'
  | 'alerts'
  | 'media'
  | 'academics'
  | 'settings';

export default function AdminShell() {
  const {
    data,
    t,
    authUser,
    authChecking,
    logout,
    resetDemoData,
    storageWarning,
    clearStorageWarning,
    isSupabaseMode,
    isDemoEnv,
  } = useSite();
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[var(--color-surface)] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="font-serif text-lg text-[var(--color-primary)]">
            Vérification de la session...
          </div>
          <p className="text-xs text-stone-500">Espace d’administration sécurisé</p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return <AdminLogin />;
  }

  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: typeof LayoutDashboard;
    adminOnly?: boolean;
  }> = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'editor', label: 'Éditeur du site', icon: FileEdit },
    { id: 'publications', label: 'Publications (5 modèles)', icon: Newspaper },
    { id: 'alerts', label: 'Alertes & Bandeaux', icon: Bell },
    { id: 'media', label: 'Médiathèque', icon: ImageIcon },
    { id: 'academics', label: 'Facultés, Formations & Équipe', icon: GraduationCap },
    { id: 'settings', label: 'Réglages, Couleurs & SEO', icon: Settings, adminOnly: true },
  ];

  const handleReset = async () => {
    await resetDemoData();
    setConfirmReset(false);
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 flex flex-col">
      {/* Persistent Admin Environment Banner */}
      <div className="bg-[var(--color-primary)] text-white px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-accent)]/40">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[var(--color-accent)] uppercase tracking-wider">
            {isSupabaseMode
              ? data.settings.isDemo
                ? 'Contenu de démonstration'
                : 'Administration CMS'
              : 'Mode démonstration local'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-white/85">
            {isSupabaseMode
              ? 'Modifications synchronisées sur Supabase et appliquées au site public.'
              : 'Modifications enregistrées localement (mode démo).'}
          </span>
        </div>
        <div className="flex items-center gap-4">
          {!isSupabaseMode && isDemoEnv && (
            confirmReset ? (
              <span className="inline-flex items-center gap-2">
                <span className="text-amber-200">Réinitialiser ?</span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="underline font-semibold text-white cursor-pointer"
                >
                  Confirmer
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-white/70 hover:text-white cursor-pointer"
                >
                  Annuler
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 text-white/80 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Réinitialiser la démo</span>
              </button>
            )
          )}
          <Link
            to="/"
            className="inline-flex items-center gap-1 font-semibold text-[var(--color-accent)] hover:text-white transition-colors"
          >
            <span>Voir le site public</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {storageWarning && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-300 px-4 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-3"
        >
          <span>{storageWarning}</span>
          <button type="button" onClick={clearStorageWarning} className="underline cursor-pointer shrink-0">
            Fermer
          </button>
        </div>
      )}

      <div className="flex-1 flex min-h-0">
        {/* Sidebar Desktop */}
        <aside className="hidden lg:flex w-64 bg-white border-r border-stone-200 flex-col shrink-0">
          <div className="p-5 border-b border-stone-200 flex items-center gap-3">
            <UniversityCrest
              logoUrl={data.settings.logoUrl}
              shortName={data.settings.shortName}
              className="w-8 h-8"
            />
            <div className="min-w-0">
              <div className="font-serif text-sm font-semibold text-[var(--color-primary)] truncate">
                {t(data.settings.name)}
              </div>
              <div className="text-[11px] text-stone-500">Administration CMS</div>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-stone-200 text-xs">
            <div className="font-semibold text-[var(--color-primary)]">{authUser.name}</div>
            <div className="text-stone-500 mt-0.5">
              Rôle : {authUser.role === 'admin' ? 'Administrateur' : 'Éditeur'}
            </div>
            <button
              type="button"
              onClick={logout}
              className="mt-3 inline-flex items-center gap-1.5 text-stone-600 hover:text-red-700 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Se déconnecter</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile Topbar */}
          <div className="lg:hidden bg-white border-b border-stone-200 px-4 h-14 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-primary)] cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              <span>{navItems.find((i) => i.id === section)?.label}</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="text-xs text-stone-600 hover:text-red-700 cursor-pointer"
            >
              Déconnexion
            </button>
          </div>

          {mobileNavOpen && (
            <div className="lg:hidden bg-white border-b border-stone-200 p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSection(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium text-left cursor-pointer ${
                      section === item.id
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'text-stone-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Contextual Workspace Body */}
          <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
            {section === 'dashboard' && <AdminDashboard onNavigate={setSection} />}
            {section === 'editor' && <AdminSiteEditor />}
            {section === 'publications' && <AdminPublications />}
            {section === 'alerts' && <AdminAlerts />}
            {section === 'media' && <AdminMedia />}
            {section === 'academics' && <AdminAcademics />}
            {section === 'settings' && <AdminSettings />}
          </main>
        </div>
      </div>
    </div>
  );
}
