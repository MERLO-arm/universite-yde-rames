import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          language?: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const TURNSTILE_SCRIPT_ID = 'cf-turnstile-script';
const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() || '';

export const isTurnstileEnabled = Boolean(TURNSTILE_SITE_KEY);

interface TurnstileWidgetProps {
  lang: 'fr' | 'en';
  resetSignal: number;
  onToken: (token: string) => void;
}

/**
 * Cloudflare Turnstile anti-spam widget.
 * Renders automatically whenever `VITE_TURNSTILE_SITE_KEY` is configured.
 */
export function TurnstileWidget({ lang, resetSignal, onToken }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [scriptError, setScriptError] = useState(false);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    let cancelled = false;

    const mountWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'light',
        language: lang,
        callback: (token) => onToken(token),
        'expired-callback': () => onToken(''),
        'error-callback': () => onToken(''),
      });
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      let script = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = TURNSTILE_SCRIPT_ID;
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      const onLoad = () => mountWidget();
      const onError = () => setScriptError(true);
      script.addEventListener('load', onLoad);
      script.addEventListener('error', onError);
      return () => {
        cancelled = true;
        script?.removeEventListener('load', onLoad);
        script?.removeEventListener('error', onError);
      };
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [lang, onToken]);

  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // ignore
      }
      onToken('');
    }
  }, [resetSignal, onToken]);

  if (!TURNSTILE_SITE_KEY) return null;

  return (
    <div className="space-y-1.5">
      <div ref={containerRef} />
      {scriptError && (
        <p role="alert" className="text-xs text-red-700">
          {lang === 'fr'
            ? 'Le module anti-spam n’a pas pu se charger. Vérifiez votre connexion ou bloqueur de scripts.'
            : 'Anti-spam verification could not load. Please check your connection or script blocker.'}
        </p>
      )}
    </div>
  );
}
