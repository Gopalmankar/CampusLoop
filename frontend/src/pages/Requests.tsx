import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Inbox, Send, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../hooks/useToast';
import { formatPrice, formatRelativeDate, getInitials } from '../lib/format';
import type { ExchangeRequest } from '../types';
import { PageHeroDecor } from '../components/layout/PageHeroDecor';
import { ImageFallback } from '../components/listings/ImageFallback';
import { Badge } from '../components/ui/Badge';
import { Button, ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { Tabs } from '../components/ui/Tabs';

type RequestTab = 'incoming' | 'outgoing';

function RequestStatusBadge({ status }: { status: ExchangeRequest['status'] }) {
  if (status === 'pending') return <Badge variant="amber">Pending</Badge>;
  if (status === 'accepted') return <Badge variant="indigo">Accepted</Badge>;
  return <Badge variant="danger">Declined</Badge>;
}

export function Requests() {
  const {
    requests,
    listings,
    currentUser,
    isLoading,
    getUserById,
    getCategoryById,
    respondToRequest,
    cancelExchangeRequest,
  } = useApp();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<RequestTab>('incoming');
  const [busyId, setBusyId] = useState<string | null>(null);

  const incomingRequests = useMemo(() => {
    if (!currentUser) return [];
    return requests
      .filter((r) => r.ownerId === currentUser.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [requests, currentUser]);

  const outgoingRequests = useMemo(() => {
    if (!currentUser) return [];
    return requests
      .filter((r) => r.requesterId === currentUser.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [requests, currentUser]);

  const pendingIncomingCount = incomingRequests.filter(
    (r) => r.status === 'pending'
  ).length;
  const pendingOutgoingCount = outgoingRequests.filter(
    (r) => r.status === 'pending'
  ).length;

  const handleRespond = async (
    req: ExchangeRequest,
    decision: 'accepted' | 'declined'
  ) => {
    setBusyId(req.id);
    try {
      await respondToRequest(req.id, decision);
      showToast({
        type: decision === 'accepted' ? 'success' : 'info',
        title:
          decision === 'accepted' ? 'Request accepted' : 'Request declined',
        description:
          decision === 'accepted'
            ? 'Item is now reserved. Coordinate pickup and mark it exchanged once handed over.'
            : 'The requester has been notified in this demo.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not update request',
        description:
          err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (req: ExchangeRequest) => {
    setBusyId(req.id);
    try {
      await cancelExchangeRequest(req.id);
      showToast({
        type: 'info',
        title: 'Request cancelled',
        description: 'Your outgoing exchange request was withdrawn.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not cancel request',
        description:
          err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const displayedRequests =
    activeTab === 'incoming' ? incomingRequests : outgoingRequests;

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 pb-16 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Exchange Requests
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Review incoming requests for your items and track items you requested.
          </p>
        </div>
        <PageHeroDecor variant="requests" />
      </div>

      <Tabs
        value={activeTab}
        onChange={setActiveTab}
        items={[
          {
            value: 'incoming',
            label: 'Incoming',
            count: pendingIncomingCount,
          },
          {
            value: 'outgoing',
            label: 'Outgoing',
            count: pendingOutgoingCount,
          },
        ]}
      />

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : displayedRequests.length === 0 ? (
        <EmptyState
          icon={
            activeTab === 'incoming' ? (
              <Inbox className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Send className="h-5 w-5" aria-hidden="true" />
            )
          }
          title={
            activeTab === 'incoming'
              ? 'No incoming requests yet'
              : 'No outgoing requests'
          }
          description={
            activeTab === 'incoming'
              ? 'When another student requests one of your listings, it will appear here.'
              : 'Browse the marketplace and request items you need for your classes.'
          }
          action={
            <ButtonLink
              to={activeTab === 'incoming' ? '/add' : '/marketplace'}
              variant="primary"
            >
              {activeTab === 'incoming' ? 'List an Item' : 'Browse Marketplace'}
            </ButtonLink>
          }
        />
      ) : (
        <div className="space-y-3.5">
          {displayedRequests.map((req) => {
            const listing = listings.find((l) => l.id === req.listingId);
            const category = listing
              ? getCategoryById(listing.categoryId)
              : undefined;
            const counterpart = getUserById(
              activeTab === 'incoming' ? req.requesterId : req.ownerId
            );
            const isBusy = busyId === req.id;

            return (
              <div
                key={req.id}
                className="group surface-3d card-3d-hover rounded-2xl border border-border bg-surface p-4 hover:border-border-strong sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <Link
                      to={listing ? `/listing/${listing.id}` : '/marketplace'}
                      className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-subtle"
                    >
                      <ImageFallback
                        imageUrl={listing?.imageUrl}
                        alt={listing?.title ?? 'Item'}
                        iconName={category?.iconName}
                        size="sm"
                      />
                    </Link>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <RequestStatusBadge status={req.status} />
                        {listing &&
                          (listing.listingType === 'free' ? (
                            <Badge variant="free">FREE</Badge>
                          ) : (
                            <span className="text-xs font-bold text-ink tabular-nums">
                              {formatPrice(listing.price, listing.listingType)}
                            </span>
                          ))}
                        <span className="text-xs text-ink-subtle">
                          {formatRelativeDate(req.createdAt)}
                        </span>
                      </div>

                      <Link
                        to={listing ? `/listing/${listing.id}` : '/marketplace'}
                        className="block truncate text-sm font-semibold text-ink hover:text-accent-hover sm:text-base"
                      >
                        {listing?.title ?? 'Listing unavailable'}
                      </Link>

                      <div className="flex items-center gap-2 text-xs text-ink-muted">
                        <span
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                          style={{
                            backgroundColor:
                              counterpart?.avatarColor ?? '#8B7CF6',
                          }}
                          aria-hidden="true"
                        >
                          {getInitials(counterpart?.name ?? 'Student')}
                        </span>
                        <span>
                          {activeTab === 'incoming'
                            ? 'Requested by '
                            : 'Listed by '}
                          <strong className="font-medium text-ink">
                            {counterpart?.name ?? 'Campus Student'}
                          </strong>
                          {counterpart
                            ? ` · ${counterpart.year}, ${counterpart.branch}`
                            : ''}
                        </span>
                      </div>

                      {req.message && (
                        <p className="mt-2 rounded-xl border border-border bg-surface-warm px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
                          “{req.message}”
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {req.status === 'pending' && (
                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      {activeTab === 'incoming' ? (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={isBusy}
                            leftIcon={
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            }
                            onClick={() => handleRespond(req, 'accepted')}
                          >
                            Accept
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            leftIcon={
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            }
                            onClick={() => handleRespond(req, 'declined')}
                          >
                            Decline
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleCancel(req)}
                        >
                          Cancel request
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
