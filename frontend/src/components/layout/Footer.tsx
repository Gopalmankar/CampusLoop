import { Link } from 'react-router-dom';
import { Repeat } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-midnight pb-20 text-white md:pb-10">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lavender text-midnight">
                <Repeat className="h-3.5 w-3.5" strokeWidth={2.3} aria-hidden="true" />
              </span>
              <span className="text-sm font-bold tracking-tight text-white">
                CampusLoop
              </span>
            </Link>
            <p className="mt-2 text-xs leading-relaxed text-white/65">
              One Campus. Shared Resources. Smarter Exchanges. Built to keep
              useful textbooks, calculators, lab gear, and notes circulating
              within your college community.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
                Explore
              </p>
              <nav
                aria-label="Footer explore links"
                className="mt-3 flex flex-col gap-2 text-xs font-medium text-white/65"
              >
                <Link to="/marketplace" className="transition-colors hover:text-lavender-soft">
                  Explore Marketplace
                </Link>
                <Link to="/marketplace?type=free" className="transition-colors hover:text-lavender-soft">
                  Free Finds
                </Link>
                <Link to="/add" className="transition-colors hover:text-lavender-soft">
                  Share an Item
                </Link>
              </nav>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
                Your Space
              </p>
              <nav
                aria-label="Footer account links"
                className="mt-3 flex flex-col gap-2 text-xs font-medium text-white/65"
              >
                <Link to="/my-listings" className="transition-colors hover:text-lavender-soft">
                  My Listings
                </Link>
                <Link to="/requests" className="transition-colors hover:text-lavender-soft">
                  Exchange Requests
                </Link>
                <Link to="/profile" className="transition-colors hover:text-lavender-soft">
                  Student Profile
                </Link>
              </nav>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>Phase 2 · Demo data stored in a local SQLite database.</p>
          <p>HACKVERSE 2026 — Smart Campus</p>
        </div>
      </div>
    </footer>
  );
}
