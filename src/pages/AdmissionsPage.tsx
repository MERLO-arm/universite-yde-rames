import React, { useState } from 'react';
import { ChevronDown, CheckCircle2 } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageSEO } from '../hooks/usePageSEO';
import { UI_STRINGS } from '../data/uiStrings';
import { SafeImage } from '../components/common/SafeImage';
import { TurnstileWidget, isTurnstileEnabled } from '../components/common/TurnstileWidget';

export default function AdmissionsPage() {
  const { data, t, lang, submitPublicMessage } = useSite();
  const { admissions } = data;
  usePageSEO({ route: '/admissions' });

  const [openFaqId, setOpenFaqId] = useState<string | null>(admissions.faqs[0]?.id ?? null);
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    programInterest: data.programs[0] ? t(data.programs[0].title) : '',
    message: '',
    honeypot: '',
  });
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!formState.fullName.trim() || !formState.email.trim() || !formState.message.trim()) return;
    if (isTurnstileEnabled && !turnstileToken) {
      setSubmitError(
        lang === 'fr'
          ? 'Veuillez valider la vérification anti-spam avant d’envoyer votre demande.'
          : 'Please complete the anti-spam check before submitting.'
      );
      return;
    }
    setSubmitting(true);
    try {
      const selectedProgram =
        formState.programInterest || (data.programs[0] ? t(data.programs[0].title) : '');
      await submitPublicMessage({
        source: 'admissions',
        fullName: formState.fullName.trim(),
        email: formState.email.trim(),
        phone: formState.phone.trim(),
        subject: `Demande d'admission — ${selectedProgram}`,
        programInterest: selectedProgram,
        message: formState.message.trim(),
        turnstileToken,
        honeypot: formState.honeypot,
      });
      setSubmitted(true);
      setFormState({
        fullName: '',
        email: '',
        phone: '',
        programInterest: data.programs[0] ? t(data.programs[0].title) : '',
        message: '',
        honeypot: '',
      });
      setTurnstileReset((n) => n + 1);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : lang === 'fr'
            ? 'Une erreur est survenue lors de l’envoi. Veuillez réessayer.'
            : 'An error occurred while submitting your inquiry. Please try again.'
      );
      setTurnstileReset((n) => n + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-[var(--color-primary)] text-white">
        <div className="absolute inset-0 opacity-30">
          <SafeImage
            src={admissions.heroImageUrl}
            alt={t(admissions.heroTitle)}
            priority
            className="w-full h-full object-cover"
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,29,58,0.68) 0%, rgba(11,29,58,0.92) 100%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--color-accent)]">
            {t(admissions.sessionLabel)}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-3 max-w-3xl leading-tight headline-balance">
            {t(admissions.heroTitle)}
          </h1>
          <p className="text-white/80 text-base sm:text-lg max-w-2xl mt-4 leading-relaxed">
            {t(admissions.heroSubtitle)}
          </p>
        </div>
      </section>

      {/* Steps */}
      <section id="etapes" className="py-20 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)] pb-6 border-b border-stone-300">
            {lang === 'fr' ? 'Les étapes de votre candidature' : 'Application Steps'}
          </h2>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {admissions.steps.map((step) => (
              <div
                key={step.id}
                className="bg-white border border-stone-200 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-serif text-2xl font-semibold text-[var(--color-accent-dark)] tabular-nums">
                      {step.stepNumber}
                    </span>
                    <span className="text-stone-500">{t(step.period)}</span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[var(--color-primary)] mt-4 leading-snug">
                    {t(step.title)}
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed mt-3">
                    {t(step.description)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Calendar */}
      <section id="calendrier" className="py-20 bg-[#EFECE4] border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <h2 className="font-serif text-3xl font-semibold text-[var(--color-primary)]">
              {lang === 'fr' ? 'Calendrier des admissions' : 'Admissions Calendar'}
            </h2>
            <p className="text-sm text-stone-600 mt-3 leading-relaxed">
              {t(admissions.sessionLabel)} · {data.settings.contact.admissionsEmail}
            </p>
          </div>
          <div className="lg:col-span-8 bg-[var(--color-surface)] border border-stone-200 divide-y divide-stone-200">
            {admissions.calendar.map((row) => (
              <div
                key={row.id}
                className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-3 items-baseline"
              >
                <div className="sm:col-span-4 font-mono-tabular text-sm font-medium text-[var(--color-accent-dark)]">
                  {t(row.date)}
                </div>
                <div className="sm:col-span-8">
                  <div className="font-serif text-lg font-semibold text-[var(--color-primary)]">
                    {t(row.milestone)}
                  </div>
                  <div className="text-xs text-stone-600 mt-1">{t(row.note)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tuition & Scholarships */}
      <section id="frais" className="py-20 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-serif text-3xl lg:text-4xl font-semibold text-[var(--color-primary)]">
              {lang === 'fr' ? 'Droits universitaires & Bourses' : 'Tuition & Scholarships'}
            </h2>
            <p className="text-sm sm:text-base text-stone-600 mt-3 leading-relaxed">
              {t(admissions.tuitionIntro)}
            </p>
          </div>

          <div className="mt-8 overflow-x-auto bg-white border border-stone-200">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-[var(--color-primary)] text-white text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-5 font-semibold">
                    {lang === 'fr' ? 'Cycle / Filière' : 'Cycle / Track'}
                  </th>
                  <th className="py-3.5 px-5 font-semibold text-right">
                    {lang === 'fr' ? 'Étudiants CEMAC / Cameroun' : 'CEMAC / National'}
                  </th>
                  <th className="py-3.5 px-5 font-semibold text-right">
                    {lang === 'fr' ? 'Étudiants internationaux' : 'International'}
                  </th>
                  <th className="py-3.5 px-5 font-semibold text-right">
                    {lang === 'fr' ? 'Frais d’inscription' : 'Registration Fee'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-sm">
                {admissions.tuitionRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F8F6F1]">
                    <td className="py-4 px-5 font-medium text-[var(--color-primary)]">
                      {t(row.cycle)}
                    </td>
                    <td className="py-4 px-5 text-right font-mono-tabular text-stone-800">
                      {row.nationalFcfa}
                    </td>
                    <td className="py-4 px-5 text-right font-mono-tabular text-stone-800">
                      {row.internationalFcfa}
                    </td>
                    <td className="py-4 px-5 text-right font-mono-tabular text-stone-600">
                      {row.registrationFcfa}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 p-6 bg-[#EFECE4] border border-stone-300 text-sm text-stone-800 leading-relaxed">
            <span className="font-semibold text-[var(--color-primary)] mr-1.5">
              {lang === 'fr' ? 'Bourses au mérite :' : 'Merit Scholarships:'}
            </span>
            {t(admissions.scholarshipNote)}
          </div>
        </div>
      </section>

      {/* Accordion FAQ + Admissions Inquiry Form */}
      <section id="faq" className="py-20 bg-[#EFECE4] border-t border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* FAQ */}
          <div className="lg:col-span-6">
            <h2 className="font-serif text-3xl font-semibold text-[var(--color-primary)] pb-5 border-b border-stone-300">
              {t(UI_STRINGS.megaMenu.faqLink)}
            </h2>
            <div className="divide-y divide-stone-300 border-b border-stone-300">
              {admissions.faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                const panelId = `faq-panel-${faq.id}`;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-serif text-lg font-medium text-[var(--color-primary)]">
                        {t(faq.question)}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-5 h-5 text-[var(--color-accent-dark)] shrink-0 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div id={panelId} className="pb-5 text-sm text-stone-700 leading-relaxed">
                        {t(faq.answer)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Admissions Contact / Pre-application Inquiry Form */}
          <div id="candidature" className="lg:col-span-6 bg-[var(--color-surface)] border border-stone-200 p-7 sm:p-9">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--color-primary)]">
              {lang === 'fr' ? 'Demande d’information & Pré-candidature' : 'Admissions Inquiry'}
            </h2>
            <p className="text-sm text-stone-600 mt-2">
              {lang === 'fr'
                ? 'Écrivez au Bureau des Admissions pour recevoir la brochure détaillée ou préparer votre dossier.'
                : 'Contact our Admissions Office to request the detailed syllabus or guidance on your dossier.'}
            </p>

            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 p-6 bg-white border border-stone-200 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-primary)]">
                    {lang === 'fr' ? 'Demande transmise' : 'Inquiry Received'}
                  </p>
                  <p className="text-sm text-stone-600 mt-1">
                    {t(UI_STRINGS.common.submittedSuccess)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-4 text-xs font-semibold text-[var(--color-accent-dark)] underline underline-offset-4 cursor-pointer"
                  >
                    {lang === 'fr' ? 'Envoyer une autre demande' : 'Send another inquiry'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="adm-website">Website</label>
                  <input
                    id="adm-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formState.honeypot}
                    onChange={(e) => setFormState((s) => ({ ...s, honeypot: e.target.value }))}
                  />
                </div>
                {submitError && (
                  <div role="alert" className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                    {submitError}
                  </div>
                )}
                <div>
                  <label htmlFor="adm-name" className="block text-xs font-semibold text-stone-700 mb-1.5">
                    {lang === 'fr' ? 'Nom complet *' : 'Full name *'}
                  </label>
                  <input
                    id="adm-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={160}
                    value={formState.fullName}
                    onChange={(e) => setFormState((s) => ({ ...s, fullName: e.target.value }))}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="adm-email" className="block text-xs font-semibold text-stone-700 mb-1.5">
                      {lang === 'fr' ? 'Adresse e-mail *' : 'Email address *'}
                    </label>
                    <input
                      id="adm-email"
                      type="email"
                      required
                      maxLength={254}
                      value={formState.email}
                      onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-phone" className="block text-xs font-semibold text-stone-700 mb-1.5">
                      {lang === 'fr' ? 'Téléphone' : 'Phone'}
                    </label>
                    <input
                      id="adm-phone"
                      type="tel"
                      maxLength={40}
                      value={formState.phone}
                      onChange={(e) => setFormState((s) => ({ ...s, phone: e.target.value }))}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="adm-program" className="block text-xs font-semibold text-stone-700 mb-1.5">
                    {lang === 'fr' ? 'Formation envisagée' : 'Program of interest'}
                  </label>
                  <select
                    id="adm-program"
                    value={formState.programInterest}
                    onChange={(e) => setFormState((s) => ({ ...s, programInterest: e.target.value }))}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
                  >
                    {data.programs.map((prog) => (
                      <option key={prog.id} value={t(prog.title)}>
                        {prog.level} — {t(prog.title)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="adm-msg" className="block text-xs font-semibold text-stone-700 mb-1.5">
                    {lang === 'fr' ? 'Votre message *' : 'Your message *'}
                  </label>
                  <textarea
                    id="adm-msg"
                    rows={4}
                    required
                    minLength={10}
                    maxLength={5000}
                    value={formState.message}
                    onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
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
                  className="w-full py-3 px-6 text-sm font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] disabled:opacity-60 transition-colors cursor-pointer"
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
        </div>
      </section>
    </div>
  );
}
