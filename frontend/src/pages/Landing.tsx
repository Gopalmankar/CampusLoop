import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  HandHeart,
  Leaf,
  Plus,
  Search,
  Send,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CategoryChips } from '../components/listings/CategoryChips';
import { HeroVisual } from '../components/listings/HeroVisual';
import { ListingGrid } from '../components/listings/ListingGrid';
import { Button, ButtonLink } from '../components/ui/Button';

export function Landing() {
  const { listings, categories, requests, isLoading } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(
      trimmed
        ? `/marketplace?q=${encodeURIComponent(trimmed)}`
        : '/marketplace'
    );
  };

  const handleCategorySelect = (categoryId: string) => {
    if (categoryId === 'all') {
      navigate('/marketplace');
    } else {
      navigate(`/marketplace?category=${encodeURIComponent(categoryId)}`);
    }
  };

  const featuredListings = useMemo(() => {
    return [...listings]
      .filter((item) => item.status !== 'exchanged')
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 8);
  }, [listings]);

  const freeListings = useMemo(() => {
    return listings
      .filter(
        (item) => item.listingType === 'free' && item.status !== 'exchanged'
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 4);
  }, [listings]);

  const impactStats = useMemo(() => {
    const activeFree = listings.filter(
      (item) => item.listingType === 'free' && item.status !== 'exchanged'
    ).length;
    const exchangedCount = listings.filter(
      (item) => item.status === 'exchanged'
    ).length;
    return {
      totalListings: listings.length,
      activeFree,
      exchangedCount,
      totalRequests: requests.length,
      totalCategories: categories.length,
    };
  }, [listings, requests, categories]);

  return (
    <div className="space-y-16 pb-16">
      {/* 1. Hero Section with 3D Visual Storytelling */}
      <section className="hero-aurora relative isolate overflow-hidden border-b border-white/10 bg-midnight text-white">
        <div aria-hidden="true" className="hero-aurora__orb hero-aurora__orb--one" />
        <div aria-hidden="true" className="hero-aurora__orb hero-aurora__orb--two" />

        <div className="relative mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="animate-fade-up lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1 text-xs font-semibold text-lavender-soft">
                <Sparkles
                  className="h-3.5 w-3.5 text-lavender-soft"
                  aria-hidden="true"
                />
                One Campus. Shared Resources. Smarter Exchanges.
              </span>

              <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-[1.05] text-white sm:text-6xl lg:text-[64px]">
                Your Campus. Your Community.{' '}
                <span className="text-lavender-soft">Your Resources.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
                Discover, share and exchange academic essentials with students
                around your campus. Save money, reuse resources and make campus
                life smarter.
              </p>

              {/* Search bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="mt-7 flex max-w-xl flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-white/50"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search calculators, books, lab coats, or notes..."
                    aria-label="Search campus listings"
                    className="h-12 w-full rounded-xl border border-white/15 bg-white/8 pl-10 pr-4 text-sm text-white placeholder:text-white/45 focus:border-lavender focus:bg-white/12 focus:outline-none focus:ring-2 focus:ring-lavender/30"
                  />
                </div>
                <Button type="submit" size="lg" className="h-12 sm:px-6">
                  Search
                </Button>
              </form>

              {/* Primary & Secondary CTAs */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <ButtonLink
                  to="/marketplace"
                  variant="primary"
                  size="lg"
                  rightIcon={
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  }
                >
                  Explore Marketplace
                </ButtonLink>
                <ButtonLink
                  to="/add"
                  variant="inverse"
                  size="lg"
                  leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                >
                  Share a Resource
                </ButtonLink>
              </div>
            </div>

            {/* Right 3D Floating Campus Scene */}
            <div className="block min-w-0 lg:col-span-5">
              <HeroVisual />
            </div>
          </div>
        </div>
      </section>

      {/* 2. How CampusLoop Works — Discover, Request, Exchange */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink">
              How CampusLoop Works
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              From unused hostel gear to another student&apos;s semester
              essential in three simple steps.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-accent-hover hover:underline"
          >
            <span>Explore Marketplace</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              step: '01',
              icon: Compass,
              title: 'Discover',
              body: 'Browse by category, branch, price, or use Gemini Smart AI Search to find exactly what your classes need.',
            },
            {
              step: '02',
              icon: Send,
              title: 'Request',
              body: 'Send an exchange request with a quick pickup note directly to the student who listed the item.',
            },
            {
              step: '03',
              icon: HandHeart,
              title: 'Exchange',
              body: 'Meet on campus, hand over the resource free or at a student-friendly price, and mark it exchanged.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="surface-3d card-3d-hover rounded-2xl border border-border bg-surface p-6 hover:border-border-strong"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent-border bg-surface-subtle text-accent-hover">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-wider text-ink-subtle tabular-nums">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Resources — Actual Backend Listings */}
      <section className="mx-auto max-w-[1200px] space-y-5 px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink">
              Featured Resources
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Live textbooks, calculators, kits, and study materials shared on
              campus.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-accent-hover hover:underline"
          >
            <span>Browse all</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <CategoryChips
          categories={categories}
          selectedCategoryId="all"
          onSelect={handleCategorySelect}
        />

        <ListingGrid
          listings={featuredListings}
          isLoading={isLoading}
          skeletonCount={8}
        />
      </section>

      {/* 4. Free Resources — Genuinely Free Listings */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="surface-3d rounded-3xl border border-border bg-surface p-5 sm:p-8">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center rounded-full border border-free-border bg-free-bg px-3 py-0.5 text-xs font-semibold text-free">
                FREE RESOURCES
              </span>
              <h2 className="mt-2.5 text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Free resources ready for pickup
              </h2>
              <p className="mt-0.5 text-sm text-ink-muted">
                Zero-cost textbooks, lab coats, and handwritten notes from
                students across your campus.
              </p>
            </div>
            <Link
              to="/marketplace?type=free"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-accent-hover hover:underline"
            >
              <span>See all free items</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ListingGrid
            listings={freeListings}
            isLoading={isLoading}
            skeletonCount={4}
          />
        </div>
      </section>

      {/* 5. Why CampusLoop — Affordability, Reuse & Student Community */}
      <section className="border-y border-border bg-surface-subtle/70 py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight text-ink">
              Why CampusLoop
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              Built around affordability, reuse, and peer-to-peer campus trust.
            </p>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Wallet,
                title: 'Affordability every term',
                body: 'Access calculators, lab gear, and reference textbooks free or at fair student prices instead of paying full retail.',
              },
              {
                icon: Leaf,
                title: 'Practical campus reuse',
                body: 'Keep functional instruments, coats, drafters, and printed notes circulating across batches instead of going unused.',
              },
              {
                icon: Users,
                title: 'Whole student community',
                body: 'Every branch and year can list, discover, and exchange directly across departments with transparent condition tags.',
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="surface-3d card-3d-hover rounded-2xl border border-border bg-surface p-6 hover:border-border-strong"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent-border bg-surface-subtle text-accent-hover">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-ink">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {pillar.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Campus Impact — Real Live Database Data Only */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-ink">
            Campus Impact
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Live totals calculated directly from the CampusLoop database.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {[
            {
              label: 'Total listings in catalog',
              value: impactStats.totalListings,
              highlight: false,
            },
            {
              label: 'Free items available now',
              value: impactStats.activeFree,
              highlight: true,
            },
            {
              label: 'Completed exchanges',
              value: impactStats.exchangedCount,
              highlight: false,
            },
            {
              label: 'Exchange requests logged',
              value: impactStats.totalRequests,
              highlight: false,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="surface-3d rounded-2xl border border-border bg-surface p-5"
            >
              <p
                className={
                  stat.highlight
                    ? 'text-3xl font-bold text-free tabular-nums'
                    : 'text-3xl font-bold text-ink tabular-nums'
                }
              >
                {stat.value}
              </p>
              <p className="mt-1.5 text-xs font-medium text-ink-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Final CTA Section */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="hero-aurora surface-3d relative isolate overflow-hidden rounded-3xl border border-white/10 p-7 text-white sm:p-12">
          <div aria-hidden="true" className="hero-aurora__orb hero-aurora__orb--two" />

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-wider text-mint">
                Keep campus resources moving
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Ready to share or discover your next semester essential?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/70 sm:text-base">
                Browse what fellow students have listed across branches, or post
                unused items in under a minute.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:shrink-0">
              <ButtonLink
                to="/marketplace"
                variant="primary"
                size="lg"
                rightIcon={
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                }
              >
                Explore Marketplace
              </ButtonLink>
              <ButtonLink to="/add" variant="inverse" size="lg">
                Share a Resource
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
