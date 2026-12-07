import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { getSupabaseClientAsync } from '../../lib/supabase';
import { UniversityCrest } from '../../components/common/UniversityCrest';
import { TurnstileWidget, isTurnstileEnabled } from '../../components/common/TurnstileWidget';

const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export default function AdminLogin() {
  const {
    data,
    t,
    lang,
    login,
    refreshSession,
    isSupabaseMode,
    authCallbackError,
    clearAuthCallbackError,
  } = useSite();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    clearAuthCallbackError();
    if (isSupabaseMode && isTurnstileEnabled && !captchaToken) {
      setError('Veuillez valider la vérification anti-spam avant de vous connecter.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email, password, captchaToken || undefined);
      if (!user) {
        const client = await getSupabaseClientAsync();
        if (client) {
          const { data: aal } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
          if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
            setMfaRequired(true);
            setSubmitting(false);
            return;
          }
        }
        setError('Identifiants invalides ou accès non autorisé.');
        setTurnstileReset((n) => n + 1);
      }
    } catch {
      setError('Service d’authentification momentanément indisponible.');
      setTurnstileReset((n) => n + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const client = await getSupabaseClientAsync();
      if (!client) {
        setError('Client Supabase indisponible.');
        return;
      }
      const { data: factors, error: factorsErr } = await client.auth.mfa.listFactors();
      const totpFactor = factors?.totp?.find((f) => f.status === 'verified') || factors?.totp?.[0];
      if (factorsErr || !totpFactor) {
        setError('Aucun facteur MFA TOTP actif trouvé pour ce compte.');
        return;
      }
      const { error: verifyErr } = await client.auth.mfa.challengeAndVerify({
        factorId: totpFactor.id,
        code: mfaCode.trim(),
      });
      if (verifyErr) {
        setError('Code de vérification TOTP invalide ou expiré.');
        return;
      }
      const profile = await refreshSession();
      if (!profile) {
        setError('Accès non autorisé pour ce compte.');
      }
    } catch {
      setError('Erreur lors de la vérification MFA.');
    } finally {
      setSubmitting(false);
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
              Espace d’administration
            </div>
            <h1 className="font-serif text-xl font-semibold text-[var(--color-primary)]">
              {t(data.settings.name)}
            </h1>
          </div>
        </div>

        {authCallbackError && (
          <div
            role="alert"
            aria-live="assertive"
            className="mt-5 p-3.5 text-xs bg-amber-50 border border-amber-300 text-amber-950 flex items-start justify-between gap-2"
          >
            <span>{authCallbackError}</span>
            <button
              type="button"
              onClick={clearAuthCallbackError}
              aria-label="Fermer"
              className="text-amber-800 hover:text-amber-950 shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {mfaRequired ? (
          <form onSubmit={handleMfaSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-mfa-code"
                className="block text-xs font-semibold text-stone-700 mb-1.5"
              >
                Code d’authentification à deux facteurs (TOTP)
              </label>
              <input
                id="admin-mfa-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-stone-50 border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                aria-live="assertive"
                className="p-3 text-xs bg-red-50 border border-red-200 text-red-800"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-sm font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{submitting ? 'Vérification...' : 'Valider le code MFA'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-stone-700 mb-1.5"
              >
                Adresse e-mail institutionnelle
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-stone-700 mb-1.5"
              >
                Mot de passe
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            {isSupabaseMode && isTurnstileEnabled && (
              <TurnstileWidget
                lang={lang}
                resetSignal={turnstileReset}
                onToken={setCaptchaToken}
              />
            )}

            {error && (
              <div
                role="alert"
                aria-live="assertive"
                className="p-3 text-xs bg-red-50 border border-red-200 text-red-800"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-sm font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{submitting ? 'Connexion...' : 'Se connecter au CMS'}</span>
            </button>
          </form>
        )}

        {IS_DEMO_MODE && (
          <div className="mt-6 p-3.5 bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
            <p className="font-semibold">Mode démonstration local activé (VITE_DEMO_MODE=true)</p>
            <p className="text-amber-800">
              Utilisez un compte de démonstration local sans backend Supabase. Désactivez cette
              variable en production.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@uly-yaounde.cm');
                  setError('');
                }}
                className="px-2.5 py-1 border border-amber-300 bg-white text-amber-950 font-medium cursor-pointer"
              >
                Pré-remplir e-mail Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('editeur@uly-yaounde.cm');
                  setError('');
                }}
                className="px-2.5 py-1 border border-amber-300 bg-white text-amber-950 font-medium cursor-pointer"
              >
                Pré-remplir e-mail Éditeur
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-stone-600 hover:text-[var(--color-primary)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retourner sur le site public</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
