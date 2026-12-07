import { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { initialAuthHashInfo } from './lib/supabase';
import { SiteProvider } from './context/SiteContext';
import { PublicLayout } from './components/layout/PublicLayout';
import HomePage from './pages/HomePage';

// Code-split secondary public routes and admin pages for optimal initial bundle performance
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ProgramsPage = lazy(() => import('./pages/ProgramsPage'));
const ProgramDetailPage = lazy(() => import('./pages/ProgramDetailPage'));
const AdmissionsPage = lazy(() => import('./pages/AdmissionsPage'));
const ResearchCampusPage = lazy(() => import('./pages/ResearchCampusPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const PublicationDetailPage = lazy(() => import('./pages/PublicationDetailPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const AdminShell = lazy(() => import('./pages/admin/AdminShell'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const id = hash.startsWith('#') ? hash.slice(1) : '';
    if (id && /^[A-Za-z][A-Za-z0-9_-]*$/.test(id)) {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function AuthCallbackRedirect() {
  const location = useLocation();
  const navigate = useNavigate();
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current || !initialAuthHashInfo.hasAuthParams) return;
    handledRef.current = true;
    const isErrorOnly = Boolean(
      (initialAuthHashInfo.error || initialAuthHashInfo.errorCode) &&
        !initialAuthHashInfo.hasAccessToken
    );

    if (!location.pathname.startsWith('/admin')) {
      if (isErrorOnly) {
        navigate('/admin', { replace: true });
      } else {
        navigate(
          {
            pathname: '/admin',
            search: window.location.search,
            hash: window.location.hash,
          },
          { replace: true }
        );
      }
    } else if (isErrorOnly && (window.location.hash || window.location.search)) {
      window.history.replaceState(null, '', '/admin');
    }
  }, [location.pathname, navigate]);

  return null;
}

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[var(--color-surface)]">
      <div className="text-xs font-mono-tabular text-stone-500 tracking-wider">
        Chargement...
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <AuthCallbackRedirect />
        <ScrollToTop />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* Public Institutional Portal */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/a-propos" element={<AboutPage />} />
              <Route path="/formations" element={<ProgramsPage />} />
              <Route path="/formations/:slug" element={<ProgramDetailPage />} />
              <Route path="/admissions" element={<AdmissionsPage />} />
              <Route path="/recherche-vie-etudiante" element={<ResearchCampusPage />} />
              <Route path="/actualites" element={<NewsPage />} />
              <Route path="/actualites/:slug" element={<PublicationDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/mentions-legales" element={<LegalPage mode="mentions" />} />
              <Route path="/confidentialite" element={<LegalPage mode="privacy" />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Admin CMS Space */}
            <Route path="/admin/*" element={<AdminShell />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </SiteProvider>
  );
}
