import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { DEMO_ACCOUNTS } from '../../services/api';
import { UniversityCrest } from '../../components/common/UniversityCrest';

export default function AdminLogin() {
  const { data, t, login } = useSite();
  const [email, setEmail] = useState(DEMO_ACCOUNTS[0].email);
  const [password, setPassword] = useState(DEMO_ACCOUNTS[0].password);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const user = await login(email, password);
    if (!user) {
      setError('Identifiants invalides. Utilisez l’un des comptes de démonstration ci-dessous.');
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

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-stone-700 mb-1.5">
              Adresse e-mail institutionnelle
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-stone-700 mb-1.5">
              Mot de passe
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>

          {error && (
            <div className="p-3 text-xs bg-red-50 border border-red-200 text-red-800">{error}</div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 px-4 text-sm font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>Se connecter au CMS</span>
          </button>
        </form>

        {/* Demo Accounts Quick Fill */}
        <div className="mt-7 pt-6 border-t border-stone-200 space-y-3">
          <p className="text-xs font-semibold text-stone-600 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-[var(--color-accent-dark)]" />
            <span>Comptes de démonstration (rôles RBAC)</span>
          </p>
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.password);
                  setError('');
                }}
                className="w-full text-left p-3 border border-stone-200 hover:border-[var(--color-primary)] bg-stone-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--color-primary)] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-accent-dark)]" />
                    {acc.role === 'admin' ? 'Administrateur' : 'Éditeur'}
                  </span>
                  <span className="font-mono-tabular text-stone-500">{acc.password}</span>
                </div>
                <div className="text-xs font-mono-tabular text-stone-700 mt-1">{acc.email}</div>
                <div className="text-[11px] text-stone-500 mt-0.5">{acc.title}</div>
              </button>
            ))}
          </div>
        </div>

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
