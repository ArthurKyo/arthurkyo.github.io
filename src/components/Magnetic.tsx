import { ReactNode, useEffect, useRef } from 'react';

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  className?: string;
  disabled?: boolean;
}

export function Magnetic({
  children,
  strength = 0.28,
  className = '',
  disabled = false,
}: MagneticProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || disabled) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    let rafId = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let active = false;

    const tick = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;

      if (!active && Math.abs(cx) < 0.08 && Math.abs(cy) < 0.08) {
        el.style.transform = 'translate3d(0, 0, 0)';
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      tx = Math.max(-14, Math.min(14, dx * strength));
      ty = Math.max(-10, Math.min(10, dy * strength));
      active = true;
      start();
    };

    const onLeave = () => {
      active = false;
      tx = 0;
      ty = 0;
      start();
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      el.style.transform = '';
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [disabled, strength]);

  return (
    <div ref={wrapRef} className={`magnetic-wrap ${className}`}>
      {children}
    </div>
  );
}
