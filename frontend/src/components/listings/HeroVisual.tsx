import { useEffect, useRef, type CSSProperties } from 'react';
import { HeartHandshake, Sparkles } from 'lucide-react';
import {
  Backpack3D,
  BookStack3D,
  Calculator3D,
  Notebook3D,
  SoftOrb3D,
  Stationery3D,
} from '../ui/CampusObjects3D';

export function HeroVisual() {
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !finePointer) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const applyVars = () => {
      rafId = 0;
      el.style.setProperty('--px', targetX.toFixed(2));
      el.style.setProperty('--py', targetY.toFixed(2));
    };

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyVars);
      }
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyVars);
      }
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      style={{ '--px': '0', '--py': '0' } as CSSProperties}
      className="hero-stage relative mx-auto w-full max-w-[500px] select-none py-4 lg:py-0"
    >
      <div
        className="hero-light hero-light--top animate-drift-soft pointer-events-none absolute -top-6 right-2 h-60 w-60 rounded-full"
      />
      <div
        className="hero-light hero-light--bottom animate-drift-soft pointer-events-none absolute bottom-0 left-0 h-48 w-48 rounded-full"
      />

      {/* 3D Floating Decorative Spheres */}
      <div
        className="pointer-events-none absolute right-14 top-16 z-0 transition-transform duration-300 ease-out"
        style={{
          transform:
            'translate3d(calc(var(--px) * -8px), calc(var(--py) * -8px), 0)',
        }}
      >
        <SoftOrb3D tone="lavender" className="animate-float-reverse h-9 w-9 opacity-85" />
      </div>
      <div
        className="pointer-events-none absolute left-10 bottom-24 z-0 transition-transform duration-300 ease-out"
        style={{
          transform:
            'translate3d(calc(var(--px) * -6px), calc(var(--py) * -6px), 0)',
        }}
      >
        <SoftOrb3D tone="mint" className="animate-float-slow h-11 w-11 opacity-90" />
      </div>

      {/* Main layered spatial composition */}
      <div className="relative h-[470px] w-full pt-20">
        {/* Back depth plate with 3D perspective */}
        <div
          className="hero-stage-plate surface-3d absolute inset-x-14 top-16 bottom-12 rounded-3xl border border-white/12 bg-indigo/75 transition-transform duration-500 ease-out"
          style={{
            transform:
              'perspective(900px) rotateY(calc(var(--px) * 3deg)) rotateX(calc(var(--py) * -3deg))',
          }}
        />

        {/* Central 3D Academic Showcase Card — Books & Backpack */}
        <div
          className="hero-layer hero-layer--central relative z-10 mx-auto w-[236px] transition-transform duration-500 ease-out"
          style={{
            transform:
              'translate3d(calc(var(--px) * 5px), calc(var(--py) * 5px), 0)',
          }}
        >
          <div className="hero-float-card hero-float-card--slow surface-3d rounded-2xl border border-white/70 bg-white/95 p-4 shadow-[0_26px_52px_-20px_rgba(24,36,58,0.32)]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 rounded-full border border-free-border bg-free-bg px-2.5 py-0.5 text-[11px] font-semibold text-free">
                FREE
              </span>
              <span className="text-[11px] font-medium text-ink-subtle">
                Sem 1–4
              </span>
            </div>

            <div className="mt-3 flex aspect-[4/3] items-center justify-center gap-1 rounded-xl border border-border bg-surface-subtle/90 p-2.5">
              <span className="hero-object-sway">
                <BookStack3D className="h-[88px] w-[88px]" />
              </span>
              <span className="hero-object-sway hero-object-sway--backpack -ml-2">
                <Backpack3D className="h-[70px] w-[70px]" />
              </span>
            </div>

            <div className="mt-3 space-y-1">
              <p className="text-xs font-semibold text-ink">
                Give Items a Second Life
              </p>
              <p className="text-[11px] leading-relaxed text-ink-muted">
                Books, calculators &amp; essentials shared on campus
              </p>
            </div>
          </div>
        </div>

        {/* Floating Top-Left: 3D Calculator Resource Card */}
        <div
          className="hero-layer hero-layer--calculator absolute left-0 top-1 z-20 transition-transform duration-500 ease-out"
          style={{
            transform:
              'translate3d(calc(var(--px) * 10px), calc(var(--py) * 9px), 0)',
          }}
        >
          <div className="hero-float-card hero-float-card--quick surface-3d rounded-2xl border border-border bg-surface px-3 py-2.5 shadow-[0_18px_36px_-16px_rgba(24,36,58,0.28)]">
            <div className="flex items-center gap-2.5">
              <Calculator3D className="h-9 w-9 shrink-0" />
              <div className="min-w-0 pr-1">
                <p className="text-xs font-semibold text-ink">Calculators</p>
                <p className="text-[10px] text-ink-muted">Under ₹300</p>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Top-Right: Free Finds Card */}
        <div
          className="hero-layer hero-layer--free absolute right-0 top-2 z-20 transition-transform duration-500 ease-out"
          style={{
            transform:
              'translate3d(calc(var(--px) * 9px), calc(var(--py) * 7px), 0)',
          }}
        >
          <div
            className="hero-float-card hero-float-card--long surface-3d rounded-2xl border border-free-border bg-surface px-3.5 py-2.5 shadow-[0_16px_32px_-16px_rgba(24,36,58,0.24)]"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-free-bg text-free">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">Free Finds</p>
                <p className="text-[10px] text-ink-muted">Zero-cost sharing</p>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Bottom-Left: 3D Notebook Card */}
        <div
          className="hero-layer hero-layer--notebook absolute -left-2 bottom-10 z-20 transition-transform duration-500 ease-out"
          style={{
            transform:
              'translate3d(calc(var(--px) * 8px), calc(var(--py) * 8px), 0)',
          }}
        >
          <div
            className="hero-float-card hero-float-card--slow surface-3d rounded-2xl border border-border bg-surface p-2 shadow-[0_18px_36px_-16px_rgba(24,36,58,0.26)]"
          >
            <div className="flex items-center gap-2 pr-1">
              <Notebook3D className="h-9 w-9 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold text-ink">Notebooks</p>
                <p className="text-[10px] text-ink-muted">Peer notes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Bottom-Right: 3D Stationery Card */}
        <div
          className="hero-layer hero-layer--stationery absolute -right-2 bottom-10 z-20 transition-transform duration-500 ease-out"
          style={{
            transform:
              'translate3d(calc(var(--px) * 8px), calc(var(--py) * 8px), 0)',
          }}
        >
          <div
            className="hero-float-card hero-float-card--quick surface-3d rounded-2xl border border-border bg-surface p-2 shadow-[0_18px_38px_-16px_rgba(24,36,58,0.26)]"
          >
            <div className="flex items-center gap-2 pr-1">
              <Stationery3D className="h-9 w-9 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold text-ink">Stationery</p>
                <p className="text-[10px] text-ink-muted">Lab &amp; desk</p>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Bottom-Center Pill: Campus Community */}
        <div
          className="hero-layer hero-layer--community absolute bottom-1 left-1/2 z-20 -translate-x-1/2 transition-transform duration-500 ease-out"
          style={{
            transform:
              'translate3d(calc(-50% + var(--px) * 6px), calc(var(--py) * 5px), 0)',
          }}
        >
          <div className="hero-float-card hero-float-card--long surface-3d rounded-full border border-accent-border bg-surface-subtle px-4 py-2 shadow-[0_12px_28px_-14px_rgba(24,36,58,0.24)]">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <HeartHandshake
                className="h-4 w-4 text-accent-hover"
                strokeWidth={2}
              />
              <span className="text-xs font-semibold text-ink">
                Campus Community
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
