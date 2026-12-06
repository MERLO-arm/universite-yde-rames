import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSEO } from '../hooks/usePageSEO';
import { UI_STRINGS } from '../data/uiStrings';
import { TurnstileWidget, isTurnstileEnabled } from '../components/common/TurnstileWidget';
import { sanitizeEmail } from '../utils/sanitizeUrl';

const CAMPUS_LANDMARKS = [
  {
    id: 'rectorat',
    x: 260,
    y: 120,
    label: { fr: 'Pavillon Central & Rectorat', en: 'Central Pavilion & Rectorate' },
    detail: { fr: 'Cour d’Honneur · Accueil institutionnel & Scolarité', en: 'Main Quadrangle · Welcome Desk & Registrar' },
  },
  {
    id: 'biblio',
    x: 150,
    y: 195,
    label: { fr: 'Grande Bibliothèque', en: 'Central Research Library' },
    detail: { fr: '185 000 ouvrages · Ouverte 07h30–20h00', en: '185,000 volumes · Open 7:30 AM–8:00 PM' },
  },
  {
    id: 'sciences',
    x: 410,
    y: 145,
    label: { fr: 'Pavillon Galilée (Sciences & Labs)', en: 'Galilee Hall (Sciences & Labs)' },
    detail: { fr: 'Laboratoires CRIA-CM, LSE & Ingénierie Numérique', en: 'CRIA-CM, LSE & Digital Engineering Labs' },
  },
  {
    id: 'amphi',
    x: 340,
    y: 255,
    label: { fr: 'Amphithéâtre des Jardins', en: 'Hillside Amphitheater' },
    detail: { fr: 'Versant Ouest · Conférences & Vie étudiante', en: 'West Slope · Lectures & Campus Life' },
  },
];

export default function ContactPage() {
  const { data, t, lang, submitPublicMessage } = useSite();
  const { contact } = data.settings;
  usePageSEO({ route: '/contact' });

  const [activeLandmark, setActiveLandmark] = useState(CAMPUS_LANDMARKS[0]);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    honeypot: '',
  });
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!form.fullName.trim() || !form.email.trim() || !form.message.trim()) return;
    if (isTurnstileEnabled && !turnstileToken) {
      setSubmitError(
        lang === 'fr'
          ? 'Veuillez valider la vérification anti-spam avant d’envoyer votre message.'
          : 'Please complete the anti-spam check before submitting.'
      );
      return;
    }
    setSubmitting(true);
    try {
      await submitPublicMessage({
        source: 'contact',
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim() || (lang === 'fr' ? 'Demande générale' : 'General inquiry'),
        message: form.message.trim(),
        turnstileToken,
        honeypot: form.honeypot,
      });
      setSent(true);
      setForm({ fullName: '', email: '', phone: '', subject: '', message: '', honeypot: '' });
      setTurnstileReset((n) => n + 1);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : lang === 'fr'
            ? 'Une erreur est survenue lors de l’envoi. Veuillez réessayer.'
            : 'An error occurred while sending your message. Please try again.'
      );
      setTurnstileReset((n) => n + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-[var(--color-primary)] text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent)]">
            {lang === 'fr' ? 'Accueil & Orientation' : 'Directory & Campus Access'}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-3 max-w-3xl headline-balance">
            {lang === 'fr' ? 'Contacter l’Université' : 'Contact the University'}
          </h1>
          <p className="text-white/80 text-base sm:text-lg max-w-2xl mt-4 leading-relaxed">
            {t(contact.address)} · {contact.poBox}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 lg:py-20 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white border border-stone-200 p-7 sm:p-10">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--color-primary)]">
              {lang === 'fr' ? 'Écrire au Rectorat ou aux services' : 'Send a Message'}
            </h2>
            <p className="text-sm text-stone-600 mt-2">
              {lang === 'fr'
                ? 'Votre message est transmis au service concerné et visible en temps réel dans le tableau de bord d’administration.'
                : 'Your inquiry is routed to the appropriate university office and recorded in the Admin console.'}
            </p>

            {sent ? (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 p-6 bg-[#F8F6F1] border border-stone-200 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-sm text-[var(--color-primary)]">
                    {lang === 'fr' ? 'Message envoyé avec succès' : 'Message Sent'}
                  </div>
                  <p className="text-sm text-stone-600 mt-1">
                    {t(UI_STRINGS.common.submittedSuccess)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-4 text-xs font-semibold text-[var(--color-accent-dark)] underline underline-offset-4 cursor-pointer"
                  >
                    {lang === 'fr' ? 'Nouveau message' : 'Send another message'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {/* Honeypot anti-spam trap (hidden from assistive technologies & users) */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="c-website">Website</label>
                  <input
                    id="c-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.honeypot}
                    onChange={(e) => setForm((s) => ({ ...s, honeypot: e.target.value }))}
                  />
                </div>
                {submitError && (
                  <div role="alert" className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                    {submitError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-name" className="block text-xs font-semibold text-stone-700 mb-1.5">
                      {lang === 'fr' ? 'Nom et prénom *' : 'Full name *'}
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={160}
                      value={form.fullName}
                      onChange={(e) => setForm((s) => ({ ...s, fullName: e.target.value }))}
                      className="w-full px-3.5 py-2.5 text-sm bg-[var(--color-surface)] border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="block text-xs font-semibold text-stone-700 mb-1.5">
                      {lang === 'fr' ? 'Adresse e-mail *' : 'Email address *'}
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      maxLength={254}
                      value={form.email}
                      onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
                      className="w-full px-3.5 py-2.5 text-sm bg-[var(--color-surface)] border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-phone" className="block text-xs font-semibold text-stone-700 mb-1.5">
                      {lang === 'fr' ? 'Téléphone' : 'Phone'}
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      maxLength={40}
                      value={form.phone}
                      onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
                      className="w-full px-3.5 py-2.5 text-sm bg-[var(--color-surface)] border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-subject" className="block text-xs font-semibold text-stone-700 mb-1.5">
                      {lang === 'fr' ? 'Objet *' : 'Subject *'}
                    </label>
                    <input
                      id="c-subject"
                      type="text"
                      required
                      minLength={2}
                      maxLength={200}
                      value={form.subject}
                      onChange={(e) => setForm((s) => ({ ...s, subject: e.target.value }))}
                      className="w-full px-3.5 py-2.5 text-sm bg-[var(--color-surface)] border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="c-message" className="block text-xs font-semibold text-stone-700 mb-1.5">
                    {lang === 'fr' ? 'Message *' : 'Message *'}
                  </label>
                  <textarea
                    id="c-message"
                    rows={5}
                    required
                    minLength={10}
                    maxLength={5000}
                    value={form.message}
                    onChange={(e) => setForm((s) => ({ ...s, message: e.target.value }))}
                    className="w-full px-3.5 py-2.5 text-sm bg-[var(--color-surface)] border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                  />
                </div>
                <TurnstileWidget
                  lang={lang}
                  resetSignal={turnstileReset}
                  onToken={setTurnstileToken}
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 text-sm font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? lang === 'fr'
                      ? 'Envoi en cours...'
                      : 'Sending...'
                    : t(UI_STRINGS.common.submit)}
                </button>
              </form>
            )}
          </div>

          {/* Coordinates & Interactive Campus Map */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-white border border-stone-200 p-7 space-y-5 text-sm">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)] pb-3 border-b border-stone-200">
                {lang === 'fr' ? 'Coordonnées officielles' : 'Official Directory'}
              </h2>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[var(--color-accent-dark)] mt-0.5 shrink-0" />
                <div>
                  <div className="font-medium text-stone-800">{t(contact.address)}</div>
                  <div className="text-xs text-stone-500 mt-0.5">{contact.poBox}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[var(--color-accent-dark)] mt-0.5 shrink-0" />
                <div className="font-mono-tabular text-xs sm:text-sm space-y-1">
                  <div>
                    <span className="text-stone-500 font-sans mr-2">
                      {lang === 'fr' ? 'Standard :' : 'Main:'}
                    </span>
                    {contact.phone}
                  </div>
                  <div>
                    <span className="text-stone-500 font-sans mr-2">Admissions :</span>
                    {contact.admissionsPhone}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[var(--color-accent-dark)] mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <div>
                    {sanitizeEmail(contact.email) ? (
                      <a href={`mailto:${sanitizeEmail(contact.email)}`} className="text-[var(--color-primary)] hover:underline">
                        {sanitizeEmail(contact.email)}
                      </a>
                    ) : (
                      <span>{contact.email}</span>
                    )}
                  </div>
                  <div>
                    {sanitizeEmail(contact.admissionsEmail) ? (
                      <a href={`mailto:${sanitizeEmail(contact.admissionsEmail)}`} className="text-[var(--color-primary)] hover:underline">
                        {sanitizeEmail(contact.admissionsEmail)}
                      </a>
                    ) : (
                      <span>{contact.admissionsEmail}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[var(--color-accent-dark)] mt-0.5 shrink-0" />
                <div className="text-stone-700">{t(contact.hours)}</div>
              </div>
            </div>

            {/* Interactive Architectural SVG Campus Map (Yaoundé) */}
            <div className="bg-white border border-stone-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold text-[var(--color-primary)]">
                  {lang === 'fr' ? 'Plan du Campus — Yaoundé' : 'Campus Map — Yaoundé'}
                </h3>
                <span className="font-mono-tabular text-xs text-stone-500">
                  {contact.coordinates.lat.toFixed(4)}° N, {contact.coordinates.lng.toFixed(4)}° E
                </span>
              </div>
              <div className="bg-[#EFECE4] p-3">
                <svg
                  viewBox="0 0 540 320"
                  role="img"
                  aria-label={lang === 'fr' ? 'Plan schématique du campus de Yaoundé' : 'Schematic campus map of Yaoundé'}
                  className="w-full h-auto"
                >
                  {/* Topographic hill contours */}
                  <rect width="540" height="320" fill="#EAE5DA" />
                  <ellipse cx="270" cy="155" rx="220" ry="120" fill="#E3DDD0" />
                  <ellipse cx="270" cy="155" rx="150" ry="80" fill="#DDD6C6" />
                  {/* Campus avenues */}
                  <path
                    d="M20 265 Q 160 220 260 155 T 520 110"
                    stroke="#FFFFFF"
                    strokeWidth="8"
                    fill="none"
                  />
                  <path
                    d="M150 295 L 260 155 L 340 255"
                    stroke="#FFFFFF"
                    strokeWidth="5"
                    fill="none"
                  />
                  {/* Architectural footprints */}
                  <rect x="225" y="102" width="70" height="36" fill="#0B1D3A" opacity="0.88" />
                  <rect x="122" y="178" width="56" height="34" fill="#17335E" opacity="0.82" />
                  <rect x="378" y="128" width="64" height="34" fill="#17335E" opacity="0.82" />
                  <circle cx="340" cy="255" r="22" fill="#17335E" opacity="0.75" />

                  {/* Interactive pins */}
                  {CAMPUS_LANDMARKS.map((lm) => {
                    const selected = activeLandmark.id === lm.id;
                    return (
                      <g
                        key={lm.id}
                        onClick={() => setActiveLandmark(lm)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={lm.x}
                          cy={lm.y}
                          r={selected ? 11 : 8}
                          fill={selected ? '#B8924A' : '#0B1D3A'}
                          stroke="#F8F6F1"
                          strokeWidth="2.5"
                        />
                        <text
                          x={lm.x}
                          y={lm.y - 16}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill="#0B1D3A"
                        >
                          {t(lm.label)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="px-6 py-4 bg-white border-t border-stone-200">
                <div className="text-xs font-semibold text-[var(--color-accent-dark)]">
                  {t(activeLandmark.label)}
                </div>
                <p className="text-xs text-stone-600 mt-1">{t(activeLandmark.detail)}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
