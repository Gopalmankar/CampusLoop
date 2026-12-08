import { Link, NavLink } from 'react-router-dom';
import { Plus, Repeat } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../lib/cn';
import { getInitials } from '../../lib/format';
import { ButtonLink } from '../ui/Button';

export function Navbar() {
  const { currentUser, requests } = useApp();

  const pendingIncomingCount = currentUser
    ? requests.filter(
        (req) => req.ownerId === currentUser.id && req.status === 'pending'
      ).length
    : 0;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      'focus-visible:outline-2 focus-visible:outline-accent',
      isActive
        ? 'bg-white/12 text-white'
        : 'text-white/70 hover:bg-white/8 hover:text-white'
    );

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-midnight/95 text-white shadow-[0_8px_24px_-18px_rgba(9,16,30,0.9)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span className="flex h-8.5 w-8.5 items-center justify-center rounded-xl bg-lavender text-midnight shadow-[0_2px_16px_-4px_rgba(139,124,246,0.7)]">
              <Repeat className="h-4.5 w-4.5" strokeWidth={2.3} aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight text-ink">
              CampusLoop
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            <NavLink to="/marketplace" className={navLinkClass}>
              Marketplace
            </NavLink>
            <NavLink to="/my-listings" className={navLinkClass}>
              My Listings
            </NavLink>
            <NavLink to="/requests" className={navLinkClass}>
              <span>Requests</span>
              {pendingIncomingCount > 0 && (
                <span
                  aria-label={`${pendingIncomingCount} pending incoming requests`}
                  className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-mint px-1.5 text-[11px] font-bold text-midnight tabular-nums"
                >
                  {pendingIncomingCount}
                </span>
              )}
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <ButtonLink
            to="/add"
            variant="primary"
            size="sm"
            className="max-sm:hidden"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            List Item
          </ButtonLink>

          <Link
            to="/profile"
            aria-label="Student profile"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-white/8 p-1 text-xs font-medium text-white transition-colors hover:border-white/30 hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-lavender sm:pr-3"
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold text-white"
              style={{ backgroundColor: currentUser?.avatarColor ?? '#8B7CF6' }}
              aria-hidden="true"
            >
              {getInitials(currentUser?.name ?? 'AS')}
            </span>
            <span className="hidden sm:inline max-w-[110px] truncate">
              {currentUser?.name.split(' ')[0] ?? 'Profile'}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
