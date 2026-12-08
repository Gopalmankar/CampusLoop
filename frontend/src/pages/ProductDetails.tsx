import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  GraduationCap,
  Layers,
  PackageX,
  Send,
  Tag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../hooks/useToast';
import { formatPrice, formatRelativeDate, getInitials } from '../lib/format';
import { ImageFallback } from '../components/listings/ImageFallback';
import { ListingGrid } from '../components/listings/ListingGrid';
import { Badge } from '../components/ui/Badge';
import { Button, ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';

export function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const {
    listings,
    requests,
    currentUser,
    isLoading,
    getCategoryById,
    getUserById,
    createExchangeRequest,
  } = useApp();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const listing = useMemo(
    () => listings.find((item) => item.id === id),
    [listings, id]
  );

  const category = listing ? getCategoryById(listing.categoryId) : undefined;
  const seller = listing ? getUserById(listing.sellerId) : undefined;

  const sellerListingsCount = useMemo(() => {
    if (!seller) return 0;
    return listings.filter(
      (item) => item.sellerId === seller.id && item.status !== 'exchanged'
    ).length;
  }, [listings, seller]);

  const existingUserRequest = useMemo(() => {
    if (!listing || !currentUser) return undefined;
    return requests.find(
      (req) =>
        req.listingId === listing.id &&
        req.requesterId === currentUser.id &&
        req.status !== 'declined'
    );
  }, [requests, listing, currentUser]);

  const relatedListings = useMemo(() => {
    if (!listing) return [];
    return listings
      .filter(
        (item) =>
          item.id !== listing.id &&
          item.categoryId === listing.categoryId &&
          item.status !== 'exchanged'
      )
      .slice(0, 4);
  }, [listings, listing]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-6 w-36 mb-6" />
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="aspect-[4/3] lg:col-span-7 rounded-2xl" />
          <div className="space-y-4 lg:col-span-5">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
        <EmptyState
          icon={<PackageX className="h-6 w-6" aria-hidden="true" />}
          title="Listing not found"
          description="This item may have been removed or the link might be incorrect."
          action={
            <ButtonLink to="/marketplace" variant="primary">
              Back to Marketplace
            </ButtonLink>
          }
        />
      </div>
    );
  }

  const isOwner = currentUser?.id === listing.sellerId;
  const isExchanged = listing.status === 'exchanged';
  const alreadyRequested = Boolean(existingUserRequest);
  const canRequest = !isOwner && !isExchanged && !alreadyRequested;

  let disabledReason = '';
  if (isOwner) {
    disabledReason = 'This is your own listing.';
  } else if (isExchanged) {
    disabledReason = 'This item has already been exchanged.';
  } else if (alreadyRequested) {
    disabledReason = 'You already have an active request for this item.';
  }

  const handleRequestSubmit = async () => {
    setIsSubmitting(true);
    try {
      await createExchangeRequest(
        listing.id,
        message.trim() ||
          `Hi ${seller?.name.split(' ')[0] ?? 'there'}, I'd like to request "${listing.title}" on CampusLoop.`
      );
      showToast({
        type: 'success',
        title: 'Exchange request sent',
        description: `${seller?.name ?? 'The owner'} will see your request in their inbox.`,
      });
      setMessage('');
      setIsModalOpen(false);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not send request',
        description:
          err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 pb-16 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Marketplace</span>
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Layered Visual + Description */}
        <div className="space-y-6 lg:col-span-7">
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-2 -bottom-2.5 top-2.5 -rotate-1 rounded-3xl border border-accent-border/70 bg-surface-subtle/85"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-1 -bottom-1.5 top-1.5 rotate-1 rounded-3xl border border-border bg-surface/75"
            />
            <div className="group surface-3d relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_22px_48px_-18px_rgba(24,36,58,0.22)]">
              <ImageFallback
                imageUrl={listing.imageUrl}
                alt={listing.title}
                iconName={category?.iconName}
                categoryLabel={category?.name}
                size="lg"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs">
            <h2 className="text-base font-semibold text-ink">
              Item Description
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
              {listing.description}
            </p>
          </div>
        </div>

        {/* Right: Pricing, Meta, Action, Seller */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-[0_10px_30px_-16px_rgba(24,36,58,0.16)]">
            <div className="flex flex-wrap items-center gap-2">
              {listing.listingType === 'free' ? (
                <Badge variant="free">FREE</Badge>
              ) : (
                <span className="text-2xl font-bold text-ink tabular-nums">
                  {formatPrice(listing.price, listing.listingType)}
                </span>
              )}

              <Badge variant="neutral">{listing.condition}</Badge>

              {listing.status === 'available' && (
                <Badge variant="indigo">Available</Badge>
              )}
              {listing.status === 'requested' && (
                <Badge variant="amber">Requested</Badge>
              )}
              {listing.status === 'exchanged' && (
                <Badge variant="dark">Exchanged</Badge>
              )}
            </div>

            <h1 className="mt-3.5 text-xl font-bold leading-snug text-ink sm:text-2xl">
              {listing.title}
            </h1>

            <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-ink-muted">
                  <Tag className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                  <span>Category</span>
                </dt>
                <dd className="font-medium text-ink">
                  {category?.name ?? 'Other'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-ink-muted">
                  <GraduationCap
                    className="h-4 w-4 text-ink-subtle"
                    aria-hidden="true"
                  />
                  <span>Branch</span>
                </dt>
                <dd className="font-medium text-ink">{listing.branch}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-ink-muted">
                  <Layers className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                  <span>Relevance</span>
                </dt>
                <dd className="font-medium text-ink">
                  {listing.semesterRelevance}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-ink-muted">
                  <Calendar
                    className="h-4 w-4 text-ink-subtle"
                    aria-hidden="true"
                  />
                  <span>Posted</span>
                </dt>
                <dd className="font-medium text-ink">
                  {formatRelativeDate(listing.createdAt)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 space-y-2.5 border-t border-border pt-5">
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                disabled={!canRequest}
                leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setIsModalOpen(true)}
              >
                {alreadyRequested
                  ? 'Request Pending'
                  : isExchanged
                    ? 'Already Exchanged'
                    : isOwner
                      ? 'Your Listing'
                      : 'Request this item'}
              </Button>

              {disabledReason && (
                <p className="text-center text-xs text-ink-muted">
                  {disabledReason}{' '}
                  {isOwner && (
                    <Link
                      to="/my-listings"
                      className="font-semibold text-accent-hover hover:underline"
                    >
                      Manage in My Listings
                    </Link>
                  )}
                  {alreadyRequested && (
                    <Link
                      to="/requests"
                      className="font-semibold text-accent-hover hover:underline"
                    >
                      View in Requests
                    </Link>
                  )}
                </p>
              )}
            </div>
          </div>

          {/* Seller Info Card */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-2xs">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              Listed by
            </span>
            <div className="mt-3 flex items-center gap-3.5">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                style={{ backgroundColor: seller?.avatarColor ?? '#8B7CF6' }}
                aria-hidden="true"
              >
                {getInitials(seller?.name ?? 'Student')}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">
                  {seller?.name ?? 'Campus Student'}
                </p>
                <p className="truncate text-xs text-ink-muted">
                  {seller?.year} · {seller?.branch}
                </p>
                <p className="mt-0.5 text-xs text-ink-subtle">
                  {seller?.collegeLabel ?? 'Your Campus'} · {sellerListingsCount}{' '}
                  active {sellerListingsCount === 1 ? 'listing' : 'listings'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Listings */}
      {relatedListings.length > 0 && (
        <section className="mt-14 border-t border-border pt-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-ink">
              More from {category?.name ?? 'this category'}
            </h2>
            <Link
              to={`/marketplace?category=${encodeURIComponent(listing.categoryId)}`}
              className="text-sm font-semibold text-accent-hover hover:underline"
            >
              View all
            </Link>
          </div>
          <ListingGrid listings={relatedListings} />
        </section>
      )}

      {/* Request Item Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Request this item"
        description={`Send an exchange request to ${seller?.name ?? 'the owner'} for "${listing.title}".`}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              isLoading={isSubmitting}
              onClick={handleRequestSubmit}
            >
              Send Request
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-sm">
            <span className="truncate font-medium text-ink pr-3">
              {listing.title}
            </span>
            {listing.listingType === 'free' ? (
              <Badge variant="free">FREE</Badge>
            ) : (
              <span className="shrink-0 font-bold text-ink tabular-nums">
                {formatPrice(listing.price, listing.listingType)}
              </span>
            )}
          </div>

          <Textarea
            label="Message to owner (optional)"
            placeholder="Mention when you can pick it up on campus (e.g. near Central Library after 4 PM) or ask a quick question..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            hint="Your request will be saved in the local database for the item owner."
          />
        </div>
      </Modal>
    </div>
  );
}
