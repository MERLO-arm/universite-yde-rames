import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, ShieldCheck, Trash2, X } from 'lucide-react';
import { getSupabaseClientAsync } from '../../lib/supabase';
import { useSite } from '../../context/SiteContext';

interface TotpFactorSummary {
  id: string;
  friendlyName: string;
  status: string;
}

interface EnrolledTotp {
  id: string;
  qrCode: string;
  secret: string;
}

export function AdminSecurityModal({ onClose }: { onClose: () => void }) {
  const { authUser, isSupabaseMode, refreshSession } = useSite();
  const [loading, setLoading] = useState(true);
  const [factors, setFactors] = useState<TotpFactorSummary[]>([]);
  const [currentLevel, setCurrentLevel] = useState<string>('aal1');
  const [enrolling, setEnrolling] = useState<EnrolledTotp | null>(null);
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadFactors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const client = await getSupabaseClientAsync();
      if (!client) return;
      const [{ data: factorData, error: factorErr }, { data: aalData }] = await Promise.all([
        client.auth.mfa.listFactors(),
        client.auth.mfa.getAuthenticatorAssuranceLevel(),
      ]);
      if (factorErr) {
        setError(factorErr.message || 'Impossible de charger les facteurs MFA.');
        return;
      }
      const totpList = (factorData?.totp || []).map((f) => ({
        id: f.id,
        friendlyName: f.friendly_name || 'Application TOTP',
        status: f.status,
      }));
      setFactors(totpList);
      if (aalData?.currentLevel) {
        setCurrentLevel(aalData.currentLevel);
      }
    } catch {
      setError('Erreur lors du chargement de la configuration MFA.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFactors();
  }, [loadFactors]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleStartEnroll = async () => {
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const client = await getSupabaseClientAsync();
      if (!client) {
        setError('Client Supabase indisponible.');
        return;
      }
      const { data, error: enrollErr } = await client.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'ULY CMS',
      });
      if (enrollErr || !data?.totp) {
        setError(enrollErr?.message || 'Impossible d’initialiser l’enrôlement TOTP.');
        return;
      }
      setEnrolling({
        id: data.id,
        qrCode: data.totp.qr_code,
        secret: data.totp.secret,
      });
      setCode('');
    } catch {
      setError('Erreur lors de la création du facteur TOTP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrolling) return;
    setError('');
    setSubmitting(true);
    try {
      const client = await getSupabaseClientAsync();
      if (!client) return;
      const { error: verifyErr } = await client.auth.mfa.challengeAndVerify({
        factorId: enrolling.id,
        code: code.trim(),
      });
      if (verifyErr) {
        setError('Code TOTP invalide ou expiré. Vérifiez l’heure de votre appareil et réessayez.');
        return;
      }
      setEnrolling(null);
      setCode('');
      setSuccessMsg('Authentification à deux facteurs (MFA TOTP) activée avec succès.');
      await refreshSession();
      await loadFactors();
    } catch {
      setError('Erreur lors de la validation du code MFA.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnenroll = async (factorId: string) => {
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const client = await getSupabaseClientAsync();
      if (!client) return;
      const { error: delErr } = await client.auth.mfa.unenroll({ factorId });
      if (delErr) {
        setError(
          delErr.message ||
            'Suppression impossible : une session MFA récente (AAL2) est requise pour retirer un facteur vérifié.'
        );
        return;
      }
      setSuccessMsg('Facteur MFA supprimé.');
      await loadFactors();
    } catch {
      setError('Erreur lors de la suppression du facteur MFA.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySecret = async (secret: string) => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const verifiedFactors = factors.filter((f) => f.status === 'verified');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mfa-security-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="bg-white border border-stone-200 shadow-xl max-w-lg w-full p-6 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-200">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[var(--color-primary)] shrink-0" />
            <div>
              <h2
                id="mfa-security-title"
                className="font-serif text-xl font-semibold text-[var(--color-primary)]"
              >
                Sécurité du compte & MFA (TOTP)
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                {authUser?.email} · Niveau de session :{' '}
                <span className="font-mono-tabular font-semibold uppercase">{currentLevel}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-1 text-stone-500 hover:text-[var(--color-primary)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isSupabaseMode ? (
          <p className="text-xs text-stone-600">
            L’enrôlement MFA TOTP est actif uniquement lorsque l’application est connectée à Supabase Auth.
          </p>
        ) : (
          <>
            {error && (
              <div
                role="alert"
                aria-live="assertive"
                className="p-3 text-xs bg-red-50 border border-red-200 text-red-800"
              >
                {error}
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="p-3 text-xs bg-emerald-50 border border-emerald-200 text-emerald-900"
              >
                {successMsg}
              </div>
            )}

            {loading ? (
              <p className="text-xs text-stone-500">Chargement de l’état MFA...</p>
            ) : enrolling ? (
              <form onSubmit={handleVerifyEnroll} className="space-y-4">
                <p className="text-xs text-stone-700 leading-relaxed">
                  Scannez ce QR code avec votre application d’authentification (Google Authenticator,
                  1Password, Bitwarden, Authy), puis saisissez le code à 6 chiffres pour confirmer.
                </p>
                <div className="flex flex-col items-center gap-3 p-4 bg-stone-50 border border-stone-200">
                  <img
                    src={enrolling.qrCode}
                    alt="QR Code MFA TOTP"
                    className="w-44 h-44 bg-white p-2 border border-stone-200"
                  />
                  <div className="w-full text-center">
                    <div className="text-[11px] text-stone-500 mb-1">Clé secrète manuelle :</div>
                    <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-white border border-stone-200">
                      <code className="text-xs font-mono-tabular text-stone-800 select-all">
                        {enrolling.secret}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopySecret(enrolling.secret)}
                        aria-label="Copier la clé MFA"
                        className="text-stone-500 hover:text-[var(--color-primary)] cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="mfa-enroll-code" className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Code de vérification à 6 chiffres
                  </label>
                  <input
                    id="mfa-enroll-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-stone-50 border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEnrolling(null);
                      setCode('');
                    }}
                    className="px-3.5 py-2 text-xs font-medium border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || code.trim().length < 6}
                    className="px-4 py-2 text-xs font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? 'Validation...' : 'Activer le MFA TOTP'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-stone-50 border border-stone-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--color-primary)]">
                      Facteurs TOTP enregistrés
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 border ${
                        verifiedFactors.length > 0
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-amber-50 border-amber-200 text-amber-800'
                      }`}
                    >
                      {verifiedFactors.length > 0 ? 'MFA actif' : 'Non configuré'}
                    </span>
                  </div>

                  {factors.length === 0 ? (
                    <p className="text-xs text-stone-600">
                      Aucun facteur TOTP enregistré pour le moment. Nous recommandons fortement d’activer
                      la double authentification sur tout compte administrateur ou éditeur.
                    </p>
                  ) : (
                    <ul className="divide-y divide-stone-200 border-t border-stone-200">
                      {factors.map((f) => (
                        <li key={f.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                          <div>
                            <div className="font-medium text-stone-800">{f.friendlyName}</div>
                            <div className="text-[11px] text-stone-500">
                              Statut : {f.status === 'verified' ? 'Vérifié' : 'En attente de validation'}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleUnenroll(f.id)}
                            className="inline-flex items-center gap-1 text-stone-500 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Retirer</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleStartEnroll}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] disabled:opacity-60 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {verifiedFactors.length > 0 ? 'Ajouter un autre facteur TOTP' : 'Configurer MFA (TOTP)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 text-xs font-medium border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
