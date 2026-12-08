import { useEffect, useRef, type CSSProperties } from 'react';
import {
  Backpack3D,
  BookStack3D,
  Calculator3D,
  Notebook3D,
} from '../ui/CampusObjects3D';

type AmbientScene =
  | 'landing'
  | 'marketplace'
  | 'details'
  | 'add'
  | 'profile'
  | 'listings'
  | 'requests'
  | 'default';

export function AmbientBackdrop({ scene }: { scene: AmbientScene }) {
  const sceneRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const element = sceneRef.current;
    if (
      !element ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }

    let frameId = 0;
    let targetX = 0;
    let targetY = 0;

    const updateParallax = () => {
      frameId = 0;
      const depths = [
        { name: 'far', amount: 4 },
        { name: 'middle', amount: 8 },
        { name: 'near', amount: 12 },
        { name: 'close', amount: 16 },
      ];

      for (const depth of depths) {
        element.style.setProperty(
          `--parallax-${depth.name}-x`,
          `${(targetX * depth.amount).toFixed(1)}px`
        );
        element.style.setProperty(
          `--parallax-${depth.name}-y`,
          `${(targetY * depth.amount).toFixed(1)}px`
        );
      }
    };

    const scheduleParallax = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(updateParallax);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      targetY = (event.clientY / window.innerHeight - 0.5) * 2;
      scheduleParallax();
    };

    const resetParallax = () => {
      targetX = 0;
      targetY = 0;
      scheduleParallax();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', resetParallax);
    window.addEventListener('blur', resetParallax);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', resetParallax);
      window.removeEventListener('blur', resetParallax);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div
      ref={sceneRef}
      aria-hidden="true"
      data-scene={scene}
      style={
        {
          '--parallax-far-x': '0px',
          '--parallax-far-y': '0px',
          '--parallax-middle-x': '0px',
          '--parallax-middle-y': '0px',
          '--parallax-near-x': '0px',
          '--parallax-near-y': '0px',
          '--parallax-close-x': '0px',
          '--parallax-close-y': '0px',
        } as CSSProperties
      }
      className="ambient-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      <div className="ambient-backdrop__glow ambient-backdrop__glow--top animate-drift-soft" />
      <div className="ambient-backdrop__glow ambient-backdrop__glow--middle animate-drift-soft" />
      <div className="ambient-backdrop__glow ambient-backdrop__glow--bottom animate-drift-soft" />
      <div className="ambient-shape ambient-shape--one" />
      <div className="ambient-shape ambient-shape--two" />

      <div className="ambient-object-depth ambient-object-depth--far">
        <div className="ambient-object ambient-object--books">
          <BookStack3D className="h-full w-full" />
        </div>
      </div>
      <div className="ambient-object-depth ambient-object-depth--middle">
        <div className="ambient-object ambient-object--calculator">
          <Calculator3D className="h-full w-full" />
        </div>
      </div>
      <div className="ambient-object-depth ambient-object-depth--near">
        <div className="ambient-object ambient-object--notebook">
          <Notebook3D className="h-full w-full" />
        </div>
      </div>
      <div className="ambient-object-depth ambient-object-depth--close">
        <div className="ambient-object ambient-object--backpack">
          <Backpack3D className="h-full w-full" />
        </div>
      </div>

      <span className="ambient-particle ambient-particle--one" />
      <span className="ambient-particle ambient-particle--two" />
      <span className="ambient-particle ambient-particle--three" />
      <span className="ambient-particle ambient-particle--four" />
    </div>
  );
}
