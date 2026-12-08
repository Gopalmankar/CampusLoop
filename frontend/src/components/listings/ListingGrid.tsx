import { useApp } from '../../context/AppContext';
import { cn } from '../../lib/cn';
import type { Listing } from '../../types';
import { ListingCardSkeleton } from '../ui/Skeleton';
import { ListingCard } from './ListingCard';

interface ListingGridProps {
  listings: Listing[];
  isLoading?: boolean;
  skeletonCount?: number;
  columns?: 3 | 4;
  className?: string;
}

export function ListingGrid({
  listings,
  isLoading = false,
  skeletonCount = 8,
  columns = 4,
  className,
}: ListingGridProps) {
  const { getCategoryById, getUserById } = useApp();

  const gridCols =
    columns === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  if (isLoading) {
    return (
      <div className={cn('grid gap-4 sm:gap-5', gridCols, className)}>
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <ListingCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  return (
    <div className={cn('grid gap-4 sm:gap-5', gridCols, className)}>
      {listings.map((listing, index) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          category={getCategoryById(listing.categoryId)}
          seller={getUserById(listing.sellerId)}
          entranceDelay={`${(index % 8) * 45}ms`}
        />
      ))}
    </div>
  );
}
