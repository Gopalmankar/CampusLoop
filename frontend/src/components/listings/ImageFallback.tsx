import { useEffect, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Compass,
  FileText,
  FlaskConical,
  Package,
  PenTool,
  Wrench,
} from 'lucide-react';
import { cn } from '../../lib/cn';
import type { CategoryIconName } from '../../types';

interface ImageFallbackProps {
  imageUrl?: string;
  alt: string;
  iconName?: CategoryIconName;
  categoryLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const iconMap: Record<CategoryIconName, typeof BookOpen> = {
  BookOpen,
  Calculator,
  Compass,
  FlaskConical,
  Wrench,
  PenTool,
  FileText,
  Package,
};

// Category-specific cool tints keep fallback artwork within the aurora palette.
const tileToneMap: Record<
  CategoryIconName,
  { bg: string; ring: string; iconWrap: string }
> = {
  BookOpen: {
    bg: 'bg-[#F0EDFF]',
    ring: 'border-[#D7D1FF]',
    iconWrap: 'bg-white text-ink border-border',
  },
  Calculator: {
    bg: 'bg-[#EEF1FF]',
    ring: 'border-[#D3D9F3]',
    iconWrap: 'bg-white text-accent-hover border-accent-border',
  },
  Compass: {
    bg: 'bg-[#EFF8F4]',
    ring: 'border-[#CEE8DC]',
    iconWrap: 'bg-white text-ink border-border',
  },
  FlaskConical: {
    bg: 'bg-[#F2F1FF]',
    ring: 'border-[#DBD7F7]',
    iconWrap: 'bg-white text-ink border-border',
  },
  Wrench: {
    bg: 'bg-[#F1F4FA]',
    ring: 'border-[#D5DBE8]',
    iconWrap: 'bg-white text-accent-hover border-accent-border',
  },
  PenTool: {
    bg: 'bg-[#EDF7F3]',
    ring: 'border-[#CDE9DC]',
    iconWrap: 'bg-white text-accent-hover border-accent-border',
  },
  FileText: {
    bg: 'bg-[#F2F1FF]',
    ring: 'border-[#DBD7F7]',
    iconWrap: 'bg-white text-ink border-border',
  },
  Package: {
    bg: 'bg-[#F4F5FA]',
    ring: 'border-[#DDE1EC]',
    iconWrap: 'bg-white text-ink-muted border-border',
  },
};

export function CategoryIcon({
  iconName = 'Package',
  className,
}: {
  iconName?: CategoryIconName;
  className?: string;
}) {
  const Icon = iconMap[iconName] ?? Package;
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}

export function ImageFallback({
  imageUrl,
  alt,
  iconName = 'Package',
  categoryLabel,
  size = 'md',
  className,
}: ImageFallbackProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        onError={() => setImgFailed(true)}
        className={cn(
          'h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]',
          className
        )}
        loading="lazy"
      />
    );
  }

  const tone = tileToneMap[iconName] ?? tileToneMap.Package;
  const ringSize =
    size === 'lg' ? 'h-28 w-28' : size === 'sm' ? 'h-12 w-12' : 'h-20 w-20';
  const iconBoxSize =
    size === 'lg'
      ? 'h-16 w-16 rounded-2xl'
      : size === 'sm'
        ? 'h-9 w-9 rounded-lg'
        : 'h-12 w-12 rounded-xl';
  const iconSize =
    size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div
      role="img"
      aria-label={alt}
      style={{
        backgroundImage:
          'radial-gradient(rgba(20, 20, 19, 0.06) 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
      className={cn(
        'relative flex h-full w-full flex-col items-center justify-center overflow-hidden select-none',
        tone.bg,
        className
      )}
    >
      <div
        className={cn(
          'flex items-center justify-center rounded-full border border-dashed bg-white/45',
          ringSize,
          tone.ring
        )}
      >
        <div
          className={cn(
            'surface-3d flex items-center justify-center border transition-transform duration-300 group-hover:scale-105',
            iconBoxSize,
            tone.iconWrap
          )}
        >
          <CategoryIcon iconName={iconName} className={iconSize} />
        </div>
      </div>
      {categoryLabel && size !== 'sm' && (
        <span className="mt-2.5 rounded-full border border-border/80 bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase text-ink-muted">
          {categoryLabel}
        </span>
      )}
    </div>
  );
}
