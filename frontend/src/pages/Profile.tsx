import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  GraduationCap,
  MapPin,
  Package,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatShortDate, getInitials } from '../lib/format';
import { PageHeroDecor } from '../components/layout/PageHeroDecor';
import { ListingGrid } from '../components/listings/ListingGrid';
import { Badge } from '../components/ui/Badge';
import { ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';

export function Profile() {
  const { currentUser, listings, requests, isLoading } = useApp();

  const stats = useMemo(() => {
    if (!currentUser) {
      return { active: 0, givenFree: 0, received: 0, sent: 0 };
    }
    const myListings = listings.filter((l) => l.sellerId === currentUser.id);
    return {
      active: myListings.filter((l) => l.status !== 'exchanged').length,
      givenFree: myListings.filter(
        (l) => l.listingType === 'free' && l.status === 'exchanged'
      ).length,
      received: requests.filter((r) => r.ownerId === currentUser.id).length,
      sent: requests.filter((r) => r.requesterId === currentUser.id).length,
    };
  }, [currentUser, listings, requests]);

  const myAvailableListings = useMemo(() => {
    if (!currentUser) return [];
    return listings.filter(
      (l) => l.sellerId === currentUser.id && l.status !== 'exchanged'
    );
  }, [listings, currentUser]);

  if (isLoading || !currentUser) {
    return (
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-36 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-8 pb-16 sm:px-6 lg:px-8">
      {/* User Header Card */}
      <section className="surface-3d relative overflow-hidden rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4 sm:items-center">
            <span
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white"
              style={{ backgroundColor: currentUser.avatarColor }}
              aria-hidden="true"
            >
              {getInitials(currentUser.name)}
            </span>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {currentUser.name}
                </h1>
                <Badge variant="neutral">Demo profile · Local SQLite data</Badge>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap
                    className="h-4 w-4 text-ink-subtle"
                    aria-hidden="true"
                  />
                  {currentUser.year} · {currentUser.branch}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin
                    className="h-4 w-4 text-ink-subtle"
                    aria-hidden="true"
                  />
                  {currentUser.collegeLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar
                    className="h-4 w-4 text-ink-subtle"
                    aria-hidden="true"
                  />
                  Joined {formatShortDate(currentUser.joinedAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <PageHeroDecor variant="profile" />
            <ButtonLink to="/my-listings" variant="secondary" size="sm">
              Manage Listings
            </ButtonLink>
            <ButtonLink
              to="/add"
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              List Item
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Summary Stats */}
      <section
        aria-label="Profile activity summary"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
      >
        {[
          { label: 'Active listings', value: stats.active, to: '/my-listings' },
          { label: 'Given free', value: stats.givenFree, to: '/my-listings' },
          { label: 'Requests received', value: stats.received, to: '/requests' },
          { label: 'Requests sent', value: stats.sent, to: '/requests' },
        ].map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            className="surface-3d card-3d-hover rounded-2xl border border-border bg-surface p-5 hover:border-border-strong"
          >
            <p className="text-2xl font-bold text-ink tabular-nums">
              {stat.value}
            </p>
            <p className="mt-1 text-xs font-medium text-ink-muted">
              {stat.label}
            </p>
          </Link>
        ))}
      </section>

      {/* Available Listings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-ink">
              Your Active Listings
            </h2>
            <p className="text-sm text-ink-muted">
              Items currently visible to students across campus.
            </p>
          </div>
          <Link
            to="/my-listings"
            className="inline-flex items-center gap-1 text-sm font-semibold text-accent-hover hover:underline"
          >
            <span>Open My Listings</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {myAvailableListings.length === 0 ? (
          <EmptyState
            icon={<Package className="h-5 w-5" aria-hidden="true" />}
            title="No active listings"
            description="You do not have any items listed right now. Share something useful with campus peers."
            action={
              <ButtonLink to="/add" variant="primary">
                List an Item
              </ButtonLink>
            }
          />
        ) : (
          <ListingGrid listings={myAvailableListings} />
        )}
      </section>
    </div>
  );
}
