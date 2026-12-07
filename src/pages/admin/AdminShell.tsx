import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  ExternalLink,
  FileEdit,
  GraduationCap,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Newspaper,
  RotateCcw,
  Settings,
  ShieldCheck,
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
import { AdminSecurityModal } from './AdminSecurityModal';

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
    needsPasswordSetup,
    completePasswordSetup,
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
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdSubmitting, setPwdSubmitting] = useState(false);
  const [pwdError, setPwdError] = useState('');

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

  if (needsPasswordSetup) {
    const handlePasswordSetup = async (e: React.FormEvent) => {
      e.preventDefault();
      setPwdError('');
      if (newPassword.length < 12) {
        setPwdError(
          'Le mot de passe doit contenir au moins 12 caractères (majuscule, minuscule, chiffre et symbole).'
        );
        return;
      }
      if (newPassword !== confirmPassword) {
        setPwdError('Les deux mots de passe ne correspondent pas.');
        return;
      }
      setPwdSubmitting(true);
      const res = await completePasswordSetup(newPassword);
      setPwdSubmitting(false);
      if (!res.ok) {
        setPwdError(res.error || 'Impossible de définir le mot de passe.');
      }
    };

    return (
      <div className="min-h-screen bg-[var(--color-surface)] flex flex-col justify-center items-center p-4">
        <div className="max-w-md w-full bg-white border border-stone-200 shadow-sm p-8">
          <div className="flex items-center gap-3 pb-6 border-b border-stone-200">
            <UniversityCrest
              logoUrl={data.settings.logoUrl}
              shortName={data.settings.shortName}
              className="w-10 h-10"
            />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-dark)]">
                Activation du compte
              </div>
              <h1 className="font-serif text-xl font-semibold text-[var(--color-primary)]">
                Définir votre mot de passe
              </h1>
            </div>
          </div>

          <p className="mt-5 text-xs text-stone-600 leading-relaxed">
            Bienvenue <strong>{authUser.name}</strong> ({authUser.email}). Définissez un mot de passe
            personnel pour finaliser l’activation de votre accès CMS.
          </p>

          <form onSubmit={handlePasswordSetup} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="setup-password"
                className="block text-xs font-semibold text-stone-700 mb-1.5"
              >
                Nouveau mot de passe
              </label>
              <input
                id="setup-password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
              />
              <p className="text-[11px] text-stone-500 mt-1">
                Minimum 12 caractères incluant majuscule, minuscule, chiffre et symbole.
              </p>
            </div>

            <div>
              <label
                htmlFor="setup-password-confirm"
                className="block text-xs font-semibold text-stone-700 mb-1.5"
              >
                Confirmer le mot de passe
              </label>
              <input
                id="setup-password-confirm"
                type="password"
                autoComplete="new-password"
                minLength={12}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            {pwdError && (
              <div
                role="alert"
                aria-live="assertive"
                className="p-3 text-xs bg-red-50 border border-red-200 text-red-800"
              >
                {pwdError}
              </div>
            )}

            <button
              type="submit"
              disabled={pwdSubmitting}
              className="w-full py-2.5 px-4 text-sm font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{pwdSubmitting ? 'Enregistrement...' : 'Activer mon compte'}</span>
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs text-stone-500 pt-4 border-t border-stone-200">
            <span>
              Rôle attribué : {authUser.role === 'admin' ? 'Administrateur' : 'Éditeur'}
            </span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 hover:text-red-700 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Se déconnecter</span>
            </button>
          </div>
        </div>
      </div>
    );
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
            <div className="mt-3 flex flex-col items-start gap-2">
              {isSupabaseMode && (
                <button
                  type="button"
                  onClick={() => setShowSecurityModal(true)}
                  className="inline-flex items-center gap-1.5 text-stone-700 hover:text-[var(--color-primary)] font-medium cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Sécurité & MFA</span>
                </button>
              )}
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 text-stone-600 hover:text-red-700 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Se déconnecter</span>
              </button>
            </div>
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
            <div className="flex items-center gap-3">
              {isSupabaseMode && (
                <button
                  type="button"
                  onClick={() => setShowSecurityModal(true)}
                  className="text-xs font-medium text-[var(--color-primary)] cursor-pointer"
                >
                  MFA
                </button>
              )}
              <button
                type="button"
                onClick={logout}
                className="text-xs text-stone-600 hover:text-red-700 cursor-pointer"
              >
                Déconnexion
              </button>
            </div>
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

      {showSecurityModal && <AdminSecurityModal onClose={() => setShowSecurityModal(false)} />}
    </div>
  );
}
