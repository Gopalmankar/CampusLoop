import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../hooks/useToast';
import { cn } from '../lib/cn';
import type { Listing, ListingCondition, ListingType } from '../types';
import { PageHeroDecor } from '../components/layout/PageHeroDecor';
import { ListingCard } from '../components/listings/ListingCard';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';

const BRANCH_OPTIONS = [
  'All Branches',
  'Computer Science (CSE)',
  'Electronics (ECE)',
  'Mechanical (ME)',
  'Civil Engineering (CE)',
  'Chemical Engineering (CHE)',
  'Biotechnology (BT)',
];

const CONDITION_OPTIONS: ListingCondition[] = [
  'New',
  'Like New',
  'Good',
  'Fair',
];

interface FormErrors {
  title?: string;
  categoryId?: string;
  description?: string;
  price?: string;
  branch?: string;
}

export function AddListing() {
  const { categories, currentUser, addListing, getCategoryById } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('cat-textbooks');
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState<ListingCondition>('Good');
  const [listingType, setListingType] = useState<ListingType>('free');
  const [price, setPrice] = useState('');
  const [branch, setBranch] = useState(
    currentUser?.branch ?? 'Computer Science (CSE)'
  );
  const [semesterRelevance, setSemesterRelevance] = useState('Sem 1–4');
  const [imageUrl, setImageUrl] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter an item title.';
    } else if (title.trim().length < 3) {
      nextErrors.title = 'Title should be at least 3 characters.';
    }

    if (!categoryId) {
      nextErrors.categoryId = 'Select a category.';
    }

    if (!description.trim()) {
      nextErrors.description = 'Add a short description of the item.';
    } else if (description.trim().length < 15) {
      nextErrors.description =
        'Description must be at least 15 characters so buyers know what to expect.';
    }

    if (listingType === 'sale') {
      const numericPrice = Number(price);
      if (!price.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
        nextErrors.price = 'Enter a valid price greater than ₹0.';
      }
    }

    if (!branch) {
      nextErrors.branch = 'Select a branch.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await addListing({
        title,
        description,
        categoryId,
        condition,
        listingType,
        price: listingType === 'free' ? 0 : Number(price),
        branch,
        semesterRelevance,
        imageUrl: imageUrl.trim() || undefined,
      });

      showToast({
        type: 'success',
        title: 'Listing published',
        description: `"${title.trim()}" is now live in the Marketplace.`,
      });
      navigate('/my-listings');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not publish listing',
        description:
          err instanceof Error
            ? err.message
            : 'Please check your fields and try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewListing: Listing = {
    id: 'preview',
    title: title.trim() || 'Item title preview',
    description:
      description.trim() ||
      'Your item condition, semester usefulness, and pickup notes will appear here.',
    categoryId,
    condition,
    listingType,
    price: listingType === 'free' ? 0 : Number(price) || 0,
    sellerId: currentUser?.id ?? 'user-1',
    branch,
    semesterRelevance: semesterRelevance.trim() || 'All Semesters',
    createdAt: new Date().toISOString(),
    status: 'available',
    imageUrl: imageUrl.trim() || undefined,
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 pb-16 sm:px-6 lg:px-8">
      <div className="mb-7 flex items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            List an Item
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Share unused textbooks, instruments, or lab gear with students on
            campus.
          </p>
        </div>
        <PageHeroDecor variant="add" />
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="surface-3d space-y-6 rounded-2xl border border-border bg-surface p-5 sm:p-7 lg:col-span-8"
        >
          <Input
            label="Item title"
            placeholder="e.g., Casio FX-991EX Scientific Calculator"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
            }}
            error={errors.title}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              error={errors.categoryId}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>

            <Select
              label="Condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value as ListingCondition)}
            >
              {CONDITION_OPTIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-ink">
                Description
              </span>
              <span
                title="AI description helper will be added in Phase 3"
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-border-strong bg-surface-warm px-2.5 py-0.5 text-[11px] font-medium text-ink-subtle cursor-not-allowed"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                AI description — coming later
              </span>
            </div>
            <Textarea
              aria-label="Description"
              placeholder="Include edition, condition details, included accessories, and preferred campus pickup spot..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description)
                  setErrors((p) => ({ ...p, description: undefined }));
              }}
              error={errors.description}
              rows={4}
            />
          </div>

          {/* Listing Type Toggle */}
          <div className="space-y-3 rounded-xl border border-border bg-surface-warm p-4">
            <span className="block text-sm font-medium text-ink">
              Pricing option
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setListingType('free');
                  setErrors((p) => ({ ...p, price: undefined }));
                }}
                className={cn(
                  'rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors min-h-[44px]',
                  listingType === 'free'
                    ? 'border-free-border bg-free-bg text-free'
                    : 'border-border bg-surface text-ink-muted hover:text-ink'
                )}
              >
                Give Away FREE
              </button>
              <button
                type="button"
                onClick={() => setListingType('sale')}
                className={cn(
                  'rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors min-h-[44px]',
                  listingType === 'sale'
                    ? 'border-accent-border bg-surface-subtle text-accent-hover'
                    : 'border-border bg-surface text-ink-muted hover:text-ink'
                )}
              >
                For Sale (₹)
              </button>
            </div>

            {listingType === 'sale' && (
              <div className="pt-1">
                <Input
                  label="Price (₹)"
                  type="number"
                  min={1}
                  placeholder="e.g., 350"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    if (errors.price)
                      setErrors((p) => ({ ...p, price: undefined }));
                  }}
                  error={errors.price}
                />
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Relevant branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              error={errors.branch}
            >
              {BRANCH_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </Select>

            <Input
              label="Semester / Year relevance"
              placeholder="e.g., Sem 1–2 or All Semesters"
              value={semesterRelevance}
              onChange={(e) => setSemesterRelevance(e.target.value)}
            />
          </div>

          <Input
            label="Image URL (optional)"
            type="url"
            placeholder="https://..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            hint="Leave blank to display a clean category tile automatically."
          />

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
            <Button
              variant="secondary"
              onClick={() => navigate('/marketplace')}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Publish Listing
            </Button>
          </div>
        </form>

        {/* Live Desktop Preview */}
        <aside
          aria-hidden="true"
          className="hidden lg:block lg:col-span-4 sticky top-24"
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              Live card preview
            </p>
            <span className="animate-float-medium rounded-full border border-accent-border bg-surface-subtle px-2.5 py-0.5 text-[10px] font-semibold text-accent-hover">
              Real-time
            </span>
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute -inset-x-2 -bottom-2.5 top-2.5 -rotate-1 rounded-3xl border border-accent-border/65 bg-surface-subtle/80" />
            <div className="relative">
              <ListingCard
                listing={previewListing}
                category={getCategoryById(categoryId)}
                seller={currentUser ?? undefined}
                disableLink
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
