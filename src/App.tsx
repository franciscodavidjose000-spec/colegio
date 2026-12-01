import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';
import { SiteContentProvider } from './contexts/SiteContentContext.tsx';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';

const AboutProgramsPage = lazy(() =>
  import('./pages/AboutProgramsPage.tsx').then((mod) => ({ default: mod.AboutProgramsPage }))
);
const NewsDocumentsPage = lazy(() =>
  import('./pages/NewsDocumentsPage.tsx').then((mod) => ({ default: mod.NewsDocumentsPage }))
);
const ContactAdmissionsPage = lazy(() =>
  import('./pages/ContactAdmissionsPage.tsx').then((mod) => ({
    default: mod.ContactAdmissionsPage,
  }))
);
const AdminEntry = lazy(() => import('./pages/admin/AdminEntry.tsx'));

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-8 text-sm text-slate-500">
      A carregar página...
    </div>
  );
}

function AppRouter() {
  const [pathname, setPathname] = useState(() => window.location.pathname || '/');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((target: string) => {
    const [pathPart, hashPart] = target.split('#');
    const cleanPath = pathPart || '/';
    window.history.pushState({}, '', target);
    setPathname(cleanPath.split('?')[0] || '/');

    if (hashPart) {
      setTimeout(() => {
        const el = document.getElementById(hashPart);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  return (
    <>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {normalizedPath === '/admin' ? (
        <Suspense fallback={<PageFallback />}>
          <AdminEntry onNavigate={navigate} />
        </Suspense>
      ) : (
        <Layout currentPath={normalizedPath} onNavigate={navigate}>
          <AnimatePresence mode="wait">
            <m.div
              key={normalizedPath}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              <Suspense fallback={<PageFallback />}>
                {normalizedPath === '/sobre-cursos' ? (
                  <AboutProgramsPage onNavigate={navigate} />
                ) : normalizedPath === '/comunicados' ? (
                  <NewsDocumentsPage />
                ) : normalizedPath === '/contactos' ? (
                  <ContactAdmissionsPage />
                ) : (
                  <HomePage onNavigate={navigate} />
                )}
              </Suspense>
            </m.div>
          </AnimatePresence>
        </Layout>
      )}
    </>
  );
}

export default function App() {
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <SiteContentProvider>
          <AppRouter />
        </SiteContentProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
