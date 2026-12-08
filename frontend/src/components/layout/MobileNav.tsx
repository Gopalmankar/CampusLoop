import { NavLink } from 'react-router-dom';
import { Home, Inbox, Package, PlusCircle, Store } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../lib/cn';

export function MobileNav() {
  const { currentUser, requests } = useApp();

  const pendingIncomingCount = currentUser
    ? requests.filter(
        (req) => req.ownerId === currentUser.id && req.status === 'pending'
      ).length
    : 0;

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium min-h-[52px] transition-colors',
      isActive ? 'text-lavender-soft font-semibold' : 'text-white/65 hover:text-white'
    );

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-midnight/96 text-white shadow-[0_-8px_24px_-18px_rgba(9,16,30,0.85)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around px-1">
        <NavLink to="/" end className={linkClass}>
          <Home className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          <span>Home</span>
        </NavLink>

        <NavLink to="/marketplace" className={linkClass}>
          <Store className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          <span>Browse</span>
        </NavLink>

        <NavLink to="/add" className={linkClass}>
          <PlusCircle className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          <span>List</span>
        </NavLink>

        <NavLink to="/my-listings" className={linkClass}>
          <Package className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          <span>Mine</span>
        </NavLink>

        <NavLink to="/requests" className={linkClass}>
          <div className="relative">
            <Inbox className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            {pendingIncomingCount > 0 && (
              <span className="absolute -top-1 -right-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-mint px-1 text-[10px] font-bold text-midnight tabular-nums">
                {pendingIncomingCount}
              </span>
            )}
          </div>
          <span>Requests</span>
        </NavLink>
      </div>
    </nav>
  );
}
