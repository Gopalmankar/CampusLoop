import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Package, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../hooks/useToast';
import { formatPrice, formatRelativeDate } from '../lib/format';
import type { Listing } from '../types';
import { PageHeroDecor } from '../components/layout/PageHeroDecor';
import { ImageFallback } from '../components/listings/ImageFallback';
import { Badge } from '../components/ui/Badge';
import { Button, ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { Tabs } from '../components/ui/Tabs';

type ListingTab = 'active' | 'exchanged';

export function MyListings() {
  const {
    listings,
    requests,
    currentUser,
    isLoading,
    getCategoryById,
    markListingAsExchanged,
    deleteListing,
  } = useApp();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<ListingTab>('active');
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const myListings = useMemo(() => {
    if (!currentUser) return [];
    return listings
      .filter((item) => item.sellerId === currentUser.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [listings, currentUser]);

  const activeListings = useMemo(
    () => myListings.filter((item) => item.status !== 'exchanged'),
    [myListings]
  );

  const exchangedListings = useMemo(
    () => myListings.filter((item) => item.status === 'exchanged'),
    [myListings]
  );

  const displayedListings =
    activeTab === 'active' ? activeListings : exchangedListings;

  const getRequestCount = (listingId: string) =>
    requests.filter((r) => r.listingId === listingId).length;

  const handleMarkExchanged = async (listing: Listing) => {
    setBusyId(listing.id);
    try {
      await markListingAsExchanged(listing.id);
      showToast({
        type: 'success',
        title: 'Marked as exchanged',
        description: `"${listing.title}" moved to Exchanged.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not update listing',
        description:
          err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await deleteListing(deleteTarget.id);
      showToast({
        type: 'info',
        title: 'Listing deleted',
        description: `"${deleteTarget.title}" was removed.`,
      });
      setDeleteTarget(null);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not delete listing',
        description:
          err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 pb-16 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            My Listings
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Track items you have shared and update their exchange status.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <PageHeroDecor variant="listings" />
          <ButtonLink
            to="/add"
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            List New Item
          </ButtonLink>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onChange={setActiveTab}
        items={[
          { value: 'active', label: 'Active', count: activeListings.length },
          {
            value: 'exchanged',
            label: 'Exchanged',
            count: exchangedListings.length,
          },
        ]}
      />

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : displayedListings.length === 0 ? (
        <EmptyState
          icon={<Package className="h-5 w-5" aria-hidden="true" />}
          title={
            activeTab === 'active'
              ? 'No active listings yet'
              : 'No exchanged items yet'
          }
          description={
            activeTab === 'active'
              ? 'Got textbooks, lab gear, or stationery lying around? List your first item in under a minute.'
              : 'Items you mark as exchanged will appear here for your record.'
          }
          action={
            activeTab === 'active' ? (
              <ButtonLink to="/add" variant="primary">
                List an Item
              </ButtonLink>
            ) : (
              <Button variant="secondary" onClick={() => setActiveTab('active')}>
                View Active Listings
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {displayedListings.map((item) => {
            const category = getCategoryById(item.categoryId);
            const requestCount = getRequestCount(item.id);
            const isBusy = busyId === item.id;

            return (
              <div
                key={item.id}
                className="group surface-3d card-3d-hover flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 hover:border-border-strong sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <Link
                    to={`/listing/${item.id}`}
                    className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-subtle"
                  >
                    <ImageFallback
                      imageUrl={item.imageUrl}
                      alt={item.title}
                      iconName={category?.iconName}
                      size="sm"
                    />
                  </Link>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.listingType === 'free' ? (
                        <Badge variant="free">FREE</Badge>
                      ) : (
                        <span className="text-sm font-bold text-ink tabular-nums">
                          {formatPrice(item.price, item.listingType)}
                        </span>
                      )}

                      {item.status === 'available' && (
                        <Badge variant="indigo">Available</Badge>
                      )}
                      {item.status === 'requested' && (
                        <Badge variant="amber">Requested</Badge>
                      )}
                      {item.status === 'exchanged' && (
                        <Badge variant="dark">Exchanged</Badge>
                      )}

                      <Badge variant="neutral">{item.condition}</Badge>
                    </div>

                    <Link
                      to={`/listing/${item.id}`}
                      className="block truncate text-base font-semibold text-ink hover:text-accent-hover transition-colors"
                    >
                      {item.title}
                    </Link>

                    <p className="text-xs text-ink-muted">
                      {category?.name ?? 'Other'} · Posted{' '}
                      {formatRelativeDate(item.createdAt)} ·{' '}
                      <span className="font-medium text-ink">
                        {requestCount}{' '}
                        {requestCount === 1 ? 'request' : 'requests'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  {item.status !== 'exchanged' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isBusy}
                      leftIcon={
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      }
                      onClick={() => handleMarkExchanged(item)}
                    >
                      Mark as Exchanged
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isBusy}
                    aria-label={`Delete ${item.title}`}
                    leftIcon={
                      <Trash2
                        className="h-3.5 w-3.5 text-danger"
                        aria-hidden="true"
                      />
                    }
                    className="text-danger hover:bg-danger-bg hover:text-danger"
                    onClick={() => setDeleteTarget(item)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Delete Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this listing?"
        description="This permanently removes the listing and its associated requests from the local database."
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setDeleteTarget(null)}
              disabled={Boolean(busyId)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={Boolean(busyId)}
              onClick={handleConfirmDelete}
            >
              Delete Listing
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-ink">
            {deleteTarget?.title}
          </span>
          ?
        </p>
      </Modal>
    </div>
  );
}
