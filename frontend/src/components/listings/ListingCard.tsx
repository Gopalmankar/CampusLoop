import { Link } from 'react-router-dom';
import type { CSSProperties, PointerEvent } from 'react';
import { cn } from '../../lib/cn';
import { formatPrice, formatRelativeDate, getInitials } from '../../lib/format';
import type { Category, Listing, User } from '../../types';
import { Badge } from '../ui/Badge';
import { ImageFallback } from './ImageFallback';

interface ListingCardProps {
  listing: Listing;
  category?: Category;
  seller?: User;
  disableLink?: boolean;
  className?: string;
  entranceDelay?: string;
}

export function ListingCard({
  listing,
  category,
  seller,
  disableLink = false,
  className,
  entranceDelay = '0ms',
}: ListingCardProps) {
  const isFree = listing.listingType === 'free';

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (
      disableLink ||
      event.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    event.currentTarget.style.setProperty(
      '--tilt-x',
      `${((x - 0.5) * 4).toFixed(2)}deg`
    );
    event.currentTarget.style.setProperty(
      '--tilt-y',
      `${((0.5 - y) * 4).toFixed(2)}deg`
    );
  };

  const resetPointerTilt = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
  };

  const cardInner = (
    <article
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointerTilt}
      style={{ animationDelay: entranceDelay } as CSSProperties}
      className={cn(
        'listing-card-enter group surface-3d flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface',
        !disableLink && 'card-3d-hover hover:border-border-strong',
        className
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-surface-warm">
        <ImageFallback
          imageUrl={listing.imageUrl}
          alt={listing.title}
          iconName={category?.iconName}
          categoryLabel={category?.name}
        />

        {listing.imageUrl && category && (
          <span className="absolute top-2.5 left-2.5 rounded-full border border-border bg-surface/95 px-2.5 py-0.5 text-[11px] font-medium text-ink shadow-2xs backdrop-blur-xs">
            {category.name}
          </span>
        )}

        {listing.status !== 'available' && (
          <div className="absolute top-2.5 right-2.5">
            {listing.status === 'requested' ? (
              <Badge variant="amber">Requested</Badge>
            ) : (
              <Badge variant="dark">Exchanged</Badge>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          {isFree ? (
            <Badge variant="free">FREE</Badge>
          ) : (
            <span className="text-[17px] font-bold tracking-tight text-ink tabular-nums">
              {formatPrice(listing.price, listing.listingType)}
            </span>
          )}
          <Badge variant="neutral">{listing.condition}</Badge>
        </div>

        <h3 className="mt-2.5 line-clamp-2 text-[15px] font-semibold leading-snug text-ink group-hover:text-accent-hover transition-colors">
          {listing.title}
        </h3>

        <p className="mt-1.5 text-[11px] font-medium text-ink-subtle truncate">
          {listing.branch} · {listing.semesterRelevance}
        </p>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
          {listing.description}
        </p>

        <div className="mt-auto pt-3.5">
          <div className="flex items-center justify-between gap-2 border-t border-border/80 pt-3 text-xs text-ink-subtle">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                style={{ backgroundColor: seller?.avatarColor ?? '#8B7CF6' }}
                aria-hidden="true"
              >
                {getInitials(seller?.name ?? 'Student')}
              </span>
              <span className="truncate font-medium text-ink-muted">
                {seller?.name ?? 'Campus Student'}
              </span>
            </div>
            <span className="shrink-0 tabular-nums">
              {formatRelativeDate(listing.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );

  if (disableLink) {
    return cardInner;
  }

  return (
    <Link
      to={`/listing/${listing.id}`}
      className="block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {cardInner}
    </Link>
  );
}
