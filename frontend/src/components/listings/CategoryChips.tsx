import { cn } from '../../lib/cn';
import type { Category } from '../../types';
import { CategoryIcon } from './ImageFallback';

interface CategoryChipsProps {
  categories: Category[];
  selectedCategoryId: string;
  onSelect: (categoryId: string) => void;
  showAllOption?: boolean;
  className?: string;
}

export function CategoryChips({
  categories,
  selectedCategoryId,
  onSelect,
  showAllOption = true,
  className,
}: CategoryChipsProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar',
        className
      )}
      role="group"
      aria-label="Filter by category"
    >
      {showAllOption && (
        <button
          type="button"
          onClick={() => onSelect('all')}
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all min-h-[38px]',
            'focus-visible:outline-2 focus-visible:outline-accent',
            selectedCategoryId === 'all'
              ? 'border-accent bg-accent text-midnight font-semibold shadow-2xs'
              : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:bg-surface-subtle/60 hover:text-ink'
          )}
        >
          All items
        </button>
      )}
      {categories.map((category) => {
        const isActive = selectedCategoryId === category.id;
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.id)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all min-h-[38px]',
              'focus-visible:outline-2 focus-visible:outline-accent',
              isActive
                ? 'border-accent bg-accent text-midnight font-semibold shadow-2xs'
                : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:bg-surface-subtle/60 hover:text-ink'
            )}
          >
            <CategoryIcon iconName={category.iconName} className="h-3.5 w-3.5" />
            <span>{category.name}</span>
          </button>
        );
      })}
    </div>
  );
}
