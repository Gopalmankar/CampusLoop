import { SlidersHorizontal, X } from 'lucide-react';
import { cn } from '../../lib/cn';
import type { ListingCondition, SortOption } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

export interface MarketplaceFilterState {
  priceType: 'all' | 'free' | 'sale';
  minPrice: string;
  maxPrice: string;
  condition: ListingCondition | 'all';
  branch: string;
  sort: SortOption;
}

interface ListingFiltersProps {
  filters: MarketplaceFilterState;
  branches: string[];
  onChange: (next: MarketplaceFilterState) => void;
  onReset: () => void;
  activeFilterCount: number;
  isDrawerOpen?: boolean;
  onCloseDrawer?: () => void;
}

const conditions: Array<ListingCondition | 'all'> = [
  'all',
  'New',
  'Like New',
  'Good',
  'Fair',
];

export function ListingFiltersPanel({
  filters,
  branches,
  onChange,
  onReset,
  activeFilterCount,
  className,
}: ListingFiltersProps & { className?: string }) {
  const update = <K extends keyof MarketplaceFilterState>(
    key: K,
    value: MarketplaceFilterState[K]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className={cn('space-y-5', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <SlidersHorizontal className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          <span>Filters</span>
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-semibold text-accent-hover hover:underline focus-visible:outline-2 focus-visible:outline-accent rounded"
          >
            Reset all
          </button>
        )}
      </div>

      {/* Price Type */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wide text-ink-subtle">
          Listing Type
        </span>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-surface-warm p-1">
          {(['all', 'free', 'sale'] as const).map((type) => {
            const active = filters.priceType === type;
            const label = type === 'all' ? 'All' : type === 'free' ? 'Free' : 'Paid';
            return (
              <button
                key={type}
                type="button"
                onClick={() => update('priceType', type)}
                className={cn(
                  'rounded-lg py-1.5 text-xs font-medium transition-colors min-h-[34px]',
                  active
                    ? 'bg-surface font-semibold text-ink shadow-2xs'
                    : 'text-ink-muted hover:text-ink'
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      {filters.priceType !== 'free' && (
        <div className="space-y-2">
          <span className="block text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Price Range (₹)
          </span>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min={0}
              placeholder="Min ₹"
              aria-label="Minimum price"
              value={filters.minPrice}
              onChange={(e) => update('minPrice', e.target.value)}
            />
            <Input
              type="number"
              min={0}
              placeholder="Max ₹"
              aria-label="Maximum price"
              value={filters.maxPrice}
              onChange={(e) => update('maxPrice', e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Condition */}
      <Select
        label="Condition"
        value={filters.condition}
        onChange={(e) =>
          update('condition', e.target.value as ListingCondition | 'all')
        }
      >
        {conditions.map((cond) => (
          <option key={cond} value={cond}>
            {cond === 'all' ? 'Any condition' : cond}
          </option>
        ))}
      </Select>

      {/* Branch */}
      <Select
        label="Branch / Department"
        value={filters.branch}
        onChange={(e) => update('branch', e.target.value)}
      >
        <option value="all">All branches</option>
        {branches.map((branch) => (
          <option key={branch} value={branch}>
            {branch}
          </option>
        ))}
      </Select>

      {/* Sort */}
      <Select
        label="Sort by"
        value={filters.sort}
        onChange={(e) => update('sort', e.target.value as SortOption)}
      >
        <option value="newest">Newest first</option>
        <option value="free-first">Free items first</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
      </Select>
    </div>
  );
}

export function MobileFiltersDrawer({
  isDrawerOpen,
  onCloseDrawer,
  ...props
}: ListingFiltersProps) {
  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-ink/40 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Marketplace filters"
      onClick={onCloseDrawer}
    >
      <div
        className="animate-fade-in w-full max-h-[86vh] overflow-y-auto rounded-t-2xl border-t border-border bg-surface p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-base font-semibold text-ink">Filter & Sort</h2>
          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label="Close filters"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-subtle hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ListingFiltersPanel {...props} />

        <div className="mt-6 pt-3 border-t border-border flex gap-2">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => {
              props.onReset();
              onCloseDrawer?.();
            }}
          >
            Clear
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            onClick={onCloseDrawer}
          >
            Show results
          </Button>
        </div>
      </div>
    </div>
  );
}
