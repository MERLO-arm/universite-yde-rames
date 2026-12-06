import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, AlertTriangle, ArrowRight, Info, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { UI_STRINGS } from '../../data/uiStrings';
import type { AlertItem } from '../../types/cms';

function isWithinDateWindow(alert: AlertItem): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (alert.startDate && today < alert.startDate) return false;
  if (alert.endDate && today > alert.endDate) return false;
  return true;
}

/**
 * Top institutional alert banner + optional dismissible popup controlled from Admin > Alertes.
 * Non-sticky so it never violates the 15% mobile sticky budget.
 */
export function AlertBar() {
  const { data, t, lang } = useSite();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [popupDismissed, setPopupDismissed] = useState<string[]>([]);
  const [popupReady, setPopupReady] = useState(false);

  const activeAlerts = useMemo(
    () =>
      data.alerts.filter(
        (item) => item.active && isWithinDateWindow(item) && !dismissedIds.includes(item.id)
      ),
    [data.alerts, dismissedIds]
  );

  // Respect non-intrusive popup pacing (brief delay, only if explicitly enabled by Admin)
  const popupAlert = useMemo(
    () =>
      data.alerts.find(
        (item) =>
          item.active &&
          item.showPopup &&
          isWithinDateWindow(item) &&
          !popupDismissed.includes(item.id)
      ),
    [data.alerts, popupDismissed]
  );

  useEffect(() => {
    if (!popupAlert) {
      setPopupReady(false);
      return;
    }
    const timer = window.setTimeout(() => setPopupReady(true), 1200);
    return () => window.clearTimeout(timer);
  }, [popupAlert]);

  const primaryAlert = activeAlerts[0];

  const getSeverityStyles = (severity: AlertItem['severity']) => {
    switch (severity) {
      case 'urgence':
        return {
          bar: 'bg-[#7F1D1D] text-white border-b border-red-900',
          icon: AlertTriangle,
          labelClass: 'text-red-200',
        };
      case 'important':
        return {
          bar: 'bg-[var(--color-primary)] text-[#F8F6F1] border-b border-white/10',
          icon: AlertCircle,
          labelClass: 'text-[var(--color-accent)]',
        };
      default:
        return {
          bar: 'bg-[#EFECE4] text-[var(--color-ink)] border-b border-stone-300',
          icon: Info,
          labelClass: 'text-[var(--color-accent-dark)]',
        };
    }
  };

  return (
    <>
      {primaryAlert && (() => {
        const style = getSeverityStyles(primaryAlert.severity);
        const Icon = style.icon;
        return (
          <div role="region" aria-label={t(primaryAlert.title)} className={`${style.bar} text-xs sm:text-sm`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${style.labelClass}`} aria-hidden="true" />
                <p className="truncate sm:whitespace-normal leading-snug">
                  <span className={`font-semibold mr-2 ${style.labelClass}`}>
                    {UI_STRINGS.alertSeverity[primaryAlert.severity][lang]} ·
                  </span>
                  <span className="font-medium mr-2">{t(primaryAlert.title)} —</span>
                  <span className="opacity-90 hidden md:inline">{t(primaryAlert.message)}</span>
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {primaryAlert.ctaLink && primaryAlert.ctaLabel && (
                  <Link
                    to={primaryAlert.ctaLink}
                    className="inline-flex items-center gap-1 font-medium underline underline-offset-4 hover:opacity-80 whitespace-nowrap"
                  >
                    <span>{t(primaryAlert.ctaLabel)}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setDismissedIds((prev) => [...prev, primaryAlert.id])}
                  aria-label={t(UI_STRINGS.common.closeNotice)}
                  className="p-1 opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {popupAlert && popupReady && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="institutional-alert-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
        >
          <div className="bg-[var(--color-surface)] text-[var(--color-ink)] max-w-lg w-full border border-stone-300 shadow-2xl p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[var(--color-accent-dark)]">
                  {UI_STRINGS.alertSeverity[popupAlert.severity][lang]}
                </p>
                <h2
                  id="institutional-alert-modal-title"
                  className="font-serif text-2xl font-semibold text-[var(--color-primary)] mt-1"
                >
                  {t(popupAlert.title)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPopupDismissed((prev) => [...prev, popupAlert.id])}
                aria-label={t(UI_STRINGS.nav.close)}
                className="p-1.5 text-stone-500 hover:text-[var(--color-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm sm:text-base text-stone-700 leading-relaxed mt-5">
              {t(popupAlert.message)}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setPopupDismissed((prev) => [...prev, popupAlert.id])}
                className="px-4 py-2 text-sm font-medium text-stone-700 hover:text-[var(--color-primary)] cursor-pointer"
              >
                {t(UI_STRINGS.nav.close)}
              </button>
              {popupAlert.ctaLink && popupAlert.ctaLabel && (
                <Link
                  to={popupAlert.ctaLink}
                  onClick={() => setPopupDismissed((prev) => [...prev, popupAlert.id])}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] transition-colors"
                >
                  <span>{t(popupAlert.ctaLabel)}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
