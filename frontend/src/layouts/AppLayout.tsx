import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { AmbientBackdrop } from '../components/layout/AmbientBackdrop';
import { Footer } from '../components/layout/Footer';
import { MobileNav } from '../components/layout/MobileNav';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';

export function AppLayout() {
  const { pathname } = useLocation();
  const { error, retryLoad } = useApp();
  const scene = pathname === '/'
    ? 'landing'
    : pathname === '/marketplace'
      ? 'marketplace'
      : pathname.startsWith('/listing/')
        ? 'details'
        : pathname === '/add'
          ? 'add'
          : pathname === '/profile'
            ? 'profile'
            : pathname === '/my-listings'
              ? 'listings'
              : pathname === '/requests'
                ? 'requests'
                : 'default';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen flex-col bg-bg text-ink">
      <AmbientBackdrop scene={scene} />
      <Navbar />
      <main className="relative z-10 flex-1">
        {error ? (
          <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
            <EmptyState
              icon={
                <AlertCircle className="h-6 w-6 text-danger" aria-hidden="true" />
              }
              title="Unable to connect to CampusLoop server"
              description={error}
              action={
                <Button
                  variant="primary"
                  leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => {
                    void retryLoad();
                  }}
                >
                  Retry Connection
                </Button>
              }
            />
          </div>
        ) : (
          <Outlet />
        )}
      </main>
      <Footer />
      <MobileNav />
    </div>
  );
}
