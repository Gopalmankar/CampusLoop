import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Info,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../hooks/useToast';
import { cn } from '../lib/cn';
import { listingService } from '../services/listingService';
import type { SmartSearchResponse } from '../types';
import { PageHeroDecor } from '../components/layout/PageHeroDecor';
import { CategoryChips } from '../components/listings/CategoryChips';
import {
  ListingFiltersPanel,
  MobileFiltersDrawer,
  type MarketplaceFilterState,
} from '../components/listings/ListingFilters';
import { ListingGrid } from '../components/listings/ListingGrid';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

const DEFAULT_FILTERS: MarketplaceFilterState = {
  priceType: 'all',
  minPrice: '',
  maxPrice: '',
  condition: 'all',
  branch: 'all',
  sort: 'newest',
};

const EXAMPLE_AI_QUERIES = [
  'I need a calculator under ₹300.',
  'Find free engineering books.',
  'Show second-hand lab coats.',
  'I need a drawing kit for mechanical engineering.',
];

export function Marketplace() {
  const { listings, categories, isLoading } = useApp();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') ?? '';
  const initialCategory = searchParams.get('category') ?? 'all';
  const initialType = searchParams.get('type');

  const [searchText, setSearchText] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [filters, setFilters] = useState<MarketplaceFilterState>({
    ...DEFAULT_FILTERS,
    priceType:
      initialType === 'free' || initialType === 'sale' ? initialType : 'all',
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Smart AI Search state (backend /api/search/smart)
  const [isSmartMode, setIsSmartMode] = useState(false);
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [smartResult, setSmartResult] = useState<SmartSearchResponse | null>(
    null
  );

  // Sync if user navigates via URL query links (e.g. from Landing)
  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    const cat = searchParams.get('category') ?? 'all';
    const type = searchParams.get('type');

    setSearchText(q);
    setSelectedCategory(cat);
    if (type === 'free' || type === 'sale') {
      setFilters((prev) => ({ ...prev, priceType: type }));
    }
  }, [searchParams]);

  const debouncedSearch = useDebounce(searchText, 220);

  const branches = useMemo(() => {
    const set = new Set<string>();
    listings.forEach((item) => {
      if (item.branch && item.branch !== 'All Branches') {
        set.add(item.branch);
      }
    });
    return Array.from(set).sort();
  }, [listings]);

  const filteredListings = useMemo(() => {
    if (isSmartMode && smartResult) {
      return smartResult.listings;
    }

    const q = debouncedSearch.trim().toLowerCase();
    const min = filters.minPrice !== '' ? Number(filters.minPrice) : null;
    const max = filters.maxPrice !== '' ? Number(filters.maxPrice) : null;

    const matched = listings.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }
      if (filters.priceType === 'free' && item.listingType !== 'free') {
        return false;
      }
      if (filters.priceType === 'sale' && item.listingType !== 'sale') {
        return false;
      }
      if (filters.condition !== 'all' && item.condition !== filters.condition) {
        return false;
      }
      if (filters.branch !== 'all' && item.branch !== filters.branch) {
        return false;
      }
      if (filters.priceType !== 'free') {
        if (min !== null && !Number.isNaN(min) && item.price < min) {
          return false;
        }
        if (max !== null && !Number.isNaN(max) && item.price > max) {
          return false;
        }
      }
      if (q) {
        const catName =
          categories
            .find((c) => c.id === item.categoryId)
            ?.name.toLowerCase() ?? '';
        const matchesQuery =
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          catName.includes(q) ||
          item.branch.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      switch (filters.sort) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'free-first': {
          if (a.listingType !== b.listingType) {
            return a.listingType === 'free' ? -1 : 1;
          }
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        }
        case 'newest':
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [
    isSmartMode,
    smartResult,
    listings,
    categories,
    debouncedSearch,
    selectedCategory,
    filters,
  ]);

  const activeChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; clear: () => void }> = [];

    if (searchText.trim()) {
      chips.push({
        key: 'q',
        label: `Search: "${searchText.trim()}"`,
        clear: () => {
          setSearchText('');
          setSmartResult(null);
        },
      });
    }
    if (!isSmartMode && selectedCategory !== 'all') {
      const cat = categories.find((c) => c.id === selectedCategory);
      chips.push({
        key: 'category',
        label: cat?.name ?? 'Category',
        clear: () => setSelectedCategory('all'),
      });
    }
    if (!isSmartMode && filters.priceType !== 'all') {
      chips.push({
        key: 'priceType',
        label: filters.priceType === 'free' ? 'Free only' : 'Paid only',
        clear: () => setFilters((p) => ({ ...p, priceType: 'all' })),
      });
    }
    if (!isSmartMode && filters.minPrice !== '') {
      chips.push({
        key: 'minPrice',
        label: `Min ₹${filters.minPrice}`,
        clear: () => setFilters((p) => ({ ...p, minPrice: '' })),
      });
    }
    if (!isSmartMode && filters.maxPrice !== '') {
      chips.push({
        key: 'maxPrice',
        label: `Max ₹${filters.maxPrice}`,
        clear: () => setFilters((p) => ({ ...p, maxPrice: '' })),
      });
    }
    if (!isSmartMode && filters.condition !== 'all') {
      chips.push({
        key: 'condition',
        label: `Condition: ${filters.condition}`,
        clear: () => setFilters((p) => ({ ...p, condition: 'all' })),
      });
    }
    if (!isSmartMode && filters.branch !== 'all') {
      chips.push({
        key: 'branch',
        label: filters.branch,
        clear: () => setFilters((p) => ({ ...p, branch: 'all' })),
      });
    }
    return chips;
  }, [isSmartMode, searchText, selectedCategory, filters, categories]);

  const resetAllFilters = () => {
    setSearchText('');
    setSelectedCategory('all');
    setFilters(DEFAULT_FILTERS);
    setSmartResult(null);
    setIsSmartMode(false);
    setSearchParams({}, { replace: true });
  };

  const runSmartSearch = async (queryToRun: string) => {
    const trimmed = queryToRun.trim();
    if (!trimmed) {
      showToast({
        type: 'info',
        title: 'Enter a query',
        description:
          'Describe what you are looking for, e.g. "calculator under 300 rupees".',
      });
      return;
    }

    setIsSmartMode(true);
    setSearchText(trimmed);
    setIsAiSearching(true);

    try {
      const response = await listingService.smartSearch(trimmed);
      setSmartResult(response);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Smart search error',
        description:
          err instanceof Error
            ? err.message
            : 'Falling back to standard keyword search.',
      });
      setIsSmartMode(false);
      setSmartResult(null);
    } finally {
      setIsAiSearching(false);
    }
  };

  const handleSearchFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSmartMode) {
      void runSmartSearch(searchText);
    }
  };

  const toggleSmartMode = () => {
    if (isSmartMode) {
      setIsSmartMode(false);
      setSmartResult(null);
    } else {
      setIsSmartMode(true);
      if (searchText.trim()) {
        void runSmartSearch(searchText);
      }
    }
  };

  return (
    <div className="pb-16">
      {/* Intro Band with subtle floating campus decor */}
      <section className="marketplace-aurora relative isolate overflow-hidden border-b border-white/10 text-white">
        <div aria-hidden="true" className="marketplace-aurora__glow" />
        <div className="relative mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-4 py-6 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[28px]">
              Campus Marketplace
            </h1>
            <p className="mt-1 text-sm text-white/70">
              Browse shared textbooks, lab gear, instruments, and notes from
              students across branches.
            </p>
          </div>

          <div className="flex items-center">
            <PageHeroDecor variant="marketplace" />
          </div>
        </div>
      </section>

      {/* Sticky Search & Category Header */}
      <div className="sticky top-16 z-30 border-b border-border bg-bg/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] space-y-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <form
            onSubmit={handleSearchFormSubmit}
            className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              {isSmartMode ? (
                <Sparkles
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-accent-hover"
                  aria-hidden="true"
                />
              ) : (
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                  aria-hidden="true"
                />
              )}
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={
                  isSmartMode
                    ? 'Ask naturally: e.g. "I need a calculator for Mechanical Engineering under 300 rupees"'
                    : 'Search by item name, subject, or branch...'
                }
                aria-label="Search marketplace items"
                className={cn(
                  'h-11 w-full rounded-xl border bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2',
                  isSmartMode
                    ? 'border-accent-border focus:border-accent-hover focus:ring-accent/25'
                    : 'border-border focus:border-accent-hover focus:ring-accent/25'
                )}
              />
              {searchText && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchText('');
                    setSmartResult(null);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-subtle hover:bg-surface-subtle hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isSmartMode && (
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="h-11"
                  isLoading={isAiSearching}
                >
                  Ask AI
                </Button>
              )}

              <button
                type="button"
                aria-pressed={isSmartMode}
                onClick={toggleSmartMode}
                className={cn(
                  'inline-flex h-11 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-all',
                  'focus-visible:outline-2 focus-visible:outline-accent',
                  isSmartMode
                    ? 'border-accent bg-accent text-midnight shadow-2xs hover:bg-lavender-soft'
                    : 'border-accent-border bg-surface-subtle text-ink hover:bg-accent-border/40'
                )}
              >
                <Sparkles
                  className={cn(
                    'h-3.5 w-3.5',
                    isSmartMode ? 'text-midnight' : 'text-accent-hover'
                  )}
                  aria-hidden="true"
                />
                <span>Smart AI Search</span>
                {isSmartMode && (
                  <span className="rounded-md bg-white/75 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">
                    ON
                  </span>
                )}
              </button>

              {!isSmartMode && (
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="h-11 lg:hidden"
                  leftIcon={
                    <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  }
                >
                  Filters
                  {activeChips.length > 0 && (
                    <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-midnight">
                      {activeChips.length}
                    </span>
                  )}
                </Button>
              )}
            </div>
          </form>

          {/* Example natural-language prompts when Smart AI Search is enabled */}
          {isSmartMode && !smartResult && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-ink-subtle">Try:</span>
              {EXAMPLE_AI_QUERIES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => void runSmartSearch(example)}
                  className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-ink-muted hover:border-accent-border hover:bg-surface-subtle hover:text-ink transition-colors"
                >
                  “{example}”
                </button>
              ))}
            </div>
          )}

          {!isSmartMode && (
            <CategoryChips
              categories={categories}
              selectedCategoryId={selectedCategory}
              onSelect={setSelectedCategory}
            />
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6 lg:px-8">
        <div className="flex items-start gap-8">
          {/* Desktop Sidebar Filters */}
          {!isSmartMode && (
            <aside
              aria-label="Marketplace filters"
              className="surface-3d hidden w-64 shrink-0 rounded-2xl border border-border bg-surface p-5 lg:block sticky top-50"
            >
              <ListingFiltersPanel
                filters={filters}
                branches={branches}
                onChange={setFilters}
                onReset={resetAllFilters}
                activeFilterCount={activeChips.length}
              />
            </aside>
          )}

          {/* Listings Area */}
          <div className="min-w-0 flex-1 space-y-4">
            {/* Smart AI Search Result Banner */}
            {isSmartMode && smartResult && (
              <div className="animate-fade-in rounded-2xl border border-accent-border bg-surface p-4 shadow-2xs">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="indigo">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        {smartResult.mode === 'gemini'
                          ? 'Gemini Smart Search'
                          : 'Keyword Fallback'}
                      </Badge>
                      <span className="text-xs text-ink-muted">
                        Query: “{smartResult.query}”
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {smartResult.parsedFilters.categoryName && (
                        <Badge variant="neutral">
                          Category: {smartResult.parsedFilters.categoryName}
                        </Badge>
                      )}
                      {smartResult.parsedFilters.priceType === 'free' && (
                        <Badge variant="free">FREE only</Badge>
                      )}
                      {typeof smartResult.parsedFilters.maxPrice === 'number' &&
                        smartResult.parsedFilters.priceType !== 'free' && (
                          <Badge variant="neutral">
                            Max ₹{smartResult.parsedFilters.maxPrice}
                          </Badge>
                        )}
                      {smartResult.parsedFilters.branch && (
                        <Badge variant="neutral">
                          Branch: {smartResult.parsedFilters.branch}
                        </Badge>
                      )}
                      {smartResult.parsedFilters.condition && (
                        <Badge variant="neutral">
                          Condition: {smartResult.parsedFilters.condition}
                        </Badge>
                      )}
                      {smartResult.parsedFilters.keywords.map((kw) => (
                        <Badge key={kw} variant="neutral">
                          Keyword: {kw}
                        </Badge>
                      ))}
                    </div>

                    {smartResult.notice && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-amber">
                        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{smartResult.notice}</span>
                      </p>
                    )}
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setIsSmartMode(false);
                      setSmartResult(null);
                    }}
                  >
                    Back to normal search
                  </Button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-ink-muted">
                Showing{' '}
                <span className="font-semibold text-ink tabular-nums">
                  {filteredListings.length}
                </span>{' '}
                {filteredListings.length === 1 ? 'listing' : 'listings'}
              </p>
            </div>

            {/* Active Filter Chips */}
            {!isSmartMode && activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.clear}
                    className="inline-flex items-center gap-1.5 rounded-full border border-accent-border bg-surface-subtle px-3 py-1 text-xs font-medium text-ink hover:bg-accent-border/40 transition-colors"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3 w-3 text-accent-hover" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-semibold text-accent-hover hover:underline px-1.5 py-1"
                >
                  Clear all
                </button>
              </div>
            )}

            {isLoading || isAiSearching ? (
              <ListingGrid
                listings={[]}
                isLoading
                columns={isSmartMode ? 4 : 3}
                skeletonCount={6}
              />
            ) : filteredListings.length === 0 ? (
              <EmptyState
                icon={<Search className="h-5 w-5" aria-hidden="true" />}
                title="No matching items found"
                description={
                  isSmartMode
                    ? 'No campus listings matched those criteria in SQLite. Try broadening your budget or switching back to normal search.'
                    : 'Try adjusting your search keywords, clearing price limits, or switching categories.'
                }
                action={
                  <Button variant="secondary" onClick={resetAllFilters}>
                    Reset all filters
                  </Button>
                }
              />
            ) : (
              <ListingGrid
                listings={filteredListings}
                columns={isSmartMode ? 4 : 3}
              />
            )}
          </div>
        </div>
      </div>

      {/* Mobile Slide-Up Filter Drawer */}
      <MobileFiltersDrawer
        isDrawerOpen={mobileFiltersOpen}
        onCloseDrawer={() => setMobileFiltersOpen(false)}
        filters={filters}
        branches={branches}
        onChange={setFilters}
        onReset={resetAllFilters}
        activeFilterCount={activeChips.length}
      />
    </div>
  );
}
