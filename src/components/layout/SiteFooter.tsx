import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Shield } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { UI_STRINGS } from '../../data/uiStrings';
import { UniversityCrest } from '../common/UniversityCrest';
import { sanitizeEmail, sanitizeUrl } from '../../utils/sanitizeUrl';

export function SiteFooter() {
  const { data, t, lang } = useSite();
  const { settings } = data;
  const currentYear = new Date().getFullYear();
  const safeLinkedin = sanitizeUrl(settings.social.linkedin);
  const safeTwitter = sanitizeUrl(settings.social.twitter);
  const safeYoutube = sanitizeUrl(settings.social.youtube);
  const safeFacebook = sanitizeUrl(settings.social.facebook);
  const safeEmail = sanitizeEmail(settings.contact.email);

  return (
    <footer className="bg-[var(--color-primary)] text-[#F8F6F1] border-t border-[var(--color-accent)]/30 cv-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-white/15">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <UniversityCrest
                logoUrl={settings.logoUrl}
                shortName={settings.shortName}
                className="w-10 h-10"
              />
              <div>
                <div className="font-serif text-lg font-semibold leading-tight">
                  {t(settings.name)}
                </div>
                <div className="text-xs text-[var(--color-accent)] tracking-wide mt-0.5">
                  {t(settings.motto)}
                </div>
              </div>
            </Link>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              {t(data.about.missionStatement)}
            </p>
            <div className="flex items-center gap-5 pt-2 text-xs text-white/70">
              {safeLinkedin && (
                <a href={safeLinkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--color-accent)] transition-colors">
                  LinkedIn
                </a>
              )}
              {safeTwitter && (
                <a href={safeTwitter} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--color-accent)] transition-colors">
                  X / Twitter
                </a>
              )}
              {safeYoutube && (
                <a href={safeYoutube} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--color-accent)] transition-colors">
                  YouTube
                </a>
              )}
              {safeFacebook && (
                <a href={safeFacebook} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--color-accent)] transition-colors">
                  Facebook
                </a>
              )}
            </div>
          </div>

          {/* Institutional Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-serif text-base font-semibold text-white">
              {lang === 'fr' ? 'L’Institution' : 'The University'}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/a-propos" className="hover:text-[var(--color-accent)] transition-colors">
                  {t(UI_STRINGS.nav.about)}
                </Link>
              </li>
              <li>
                <Link to="/a-propos#histoire" className="hover:text-[var(--color-accent)] transition-colors">
                  {t(UI_STRINGS.megaMenu.historyLink)}
                </Link>
              </li>
              <li>
                <Link to="/a-propos#gouvernance" className="hover:text-[var(--color-accent)] transition-colors">
                  {t(UI_STRINGS.megaMenu.governanceLink)}
                </Link>
              </li>
              <li>
                <Link to="/actualites" className="hover:text-[var(--color-accent)] transition-colors">
                  {t(UI_STRINGS.nav.news)}
                </Link>
              </li>
            </ul>
          </div>

          {/* Academics & Campus */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-serif text-base font-semibold text-white">
              {lang === 'fr' ? 'Études & Campus' : 'Academics'}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/formations" className="hover:text-[var(--color-accent)] transition-colors">
                  {t(UI_STRINGS.nav.programs)}
                </Link>
              </li>
              <li>
                <Link to="/admissions" className="hover:text-[var(--color-accent)] transition-colors">
                  {t(UI_STRINGS.nav.admissions)}
                </Link>
              </li>
              <li>
                <Link to="/recherche-vie-etudiante" className="hover:text-[var(--color-accent)] transition-colors">
                  {t(UI_STRINGS.nav.research)}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[var(--color-accent)] transition-colors">
                  {t(UI_STRINGS.nav.contact)}
                </Link>
              </li>
            </ul>
          </div>

          {/* Coordinates */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-serif text-base font-semibold text-white">
              {lang === 'fr' ? 'Coordonnées' : 'Contact'}
            </h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[var(--color-accent)] mt-0.5 shrink-0" />
                <span>
                  {t(settings.contact.address)} · {settings.contact.poBox}
                </span>
              </li>
              <li className="flex items-center gap-2.5 font-mono-tabular text-xs sm:text-sm">
                <Phone className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                <span>{settings.contact.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                {safeEmail ? (
                  <a href={`mailto:${safeEmail}`} className="hover:text-[var(--color-accent)] transition-colors">
                    {safeEmail}
                  </a>
                ) : (
                  <span>{settings.contact.email}</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Admin Access */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/65">
          <div className="space-y-1">
            <p>
              © {currentYear} {t(settings.name)}. {t(UI_STRINGS.common.allRightsReserved)}
            </p>
            <p className="text-white/50">{t(UI_STRINGS.common.demoSiteDisclaimer)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/mentions-legales" className="hover:text-white transition-colors">
              {t(UI_STRINGS.common.legalNotice)}
            </Link>
            <Link to="/confidentialite" className="hover:text-white transition-colors">
              {t(UI_STRINGS.common.privacyPolicy)}
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-[var(--color-accent)] hover:text-white transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{t(UI_STRINGS.nav.admin)}</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
