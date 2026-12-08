import { Compass } from 'lucide-react';
import { ButtonLink } from '../components/ui/Button';

export function NotFound() {
  return (
    <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
      <div className="relative mb-5 flex items-center justify-center">
        <div
          aria-hidden="true"
          className="animate-drift-soft absolute h-20 w-20 rounded-full bg-surface-subtle opacity-90"
        />
        <div className="animate-float-slow relative flex h-14 w-14 items-center justify-center rounded-2xl border border-accent-border bg-surface text-accent-hover shadow-sm">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-ink-subtle">
        404 — Page not found
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted leading-relaxed">
        The route you opened doesn&apos;t exist on CampusLoop. Head back to the
        home page or explore active campus listings.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <ButtonLink to="/" variant="primary">
          Go to Home
        </ButtonLink>
        <ButtonLink to="/marketplace" variant="secondary">
          Browse Marketplace
        </ButtonLink>
      </div>
    </div>
  );
}
