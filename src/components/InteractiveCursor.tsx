import { useEffect, useRef, useState } from 'react';

interface InteractiveCursorProps {
  disabled: boolean;
}

export interface CursorPillPayload {
  label: string;
  sub?: string;
}

const CURSOR_EVENT = 'portfolio:cursor-pill';

export function dispatchCursorPill(payload: CursorPillPayload | null) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<CursorPillPayload | null>(CURSOR_EVENT, { detail: payload }));
}

export function InteractiveCursor({ disabled }: InteractiveCursorProps) {
  const pillRef = useRef<HTMLDivElement | null>(null);
  const [pill, setPill] = useState<CursorPillPayload | null>(null);
  const externalRef = useRef<CursorPillPayload | null>(null);

  useEffect(() => {
    if (disabled) {
      setPill(null);
      externalRef.current = null;
      return;
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    let rafId = 0;
    let mx = -200;
    let my = -200;
    let rx = -200;
    let ry = -200;
    let primed = false;
    let pillActive = false;
    let pendingSurface: HTMLElement | null = null;
    let pendingClientX = 0;
    let pendingClientY = 0;

    const tick = () => {
      rafId = 0;

      if (pendingSurface) {
        const rect = pendingSurface.getBoundingClientRect();
        pendingSurface.style.setProperty('--mx', `${(pendingClientX - rect.left).toFixed(1)}px`);
        pendingSurface.style.setProperty('--my', `${(pendingClientY - rect.top).toFixed(1)}px`);
        pendingSurface = null;
      }

      if (!pillActive) return;

      rx += (mx - rx) * 0.28;
      ry += (my - ry) * 0.28;

      if (pillRef.current) {
        const clampedX = Math.min(window.innerWidth - 210, Math.max(12, rx + 16));
        const clampedY = Math.min(window.innerHeight - 48, Math.max(12, ry + 18));
        pillRef.current.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
      }

      if (Math.abs(mx - rx) > 0.25 || Math.abs(my - ry) > 0.25) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rx = mx;
        ry = my;
      }
    };

    const ensureFrame = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!primed) {
        rx = mx;
        ry = my;
        primed = true;
      }

      const target = e.target as HTMLElement | null;

      // Batch specular refraction into rAF so high-Hz mice never thrash styles
      const surface = target?.closest<HTMLElement>('.spotlight-surface');
      if (surface) {
        pendingSurface = surface;
        pendingClientX = e.clientX;
        pendingClientY = e.clientY;
        ensureFrame();
      }

      if (externalRef.current) {
        pillActive = true;
        ensureFrame();
        return;
      }

      const labelled = target?.closest<HTMLElement>('[data-cursor-label]');
      if (labelled?.dataset.cursorLabel) {
        const nextLabel = labelled.dataset.cursorLabel;
        const nextSub = labelled.dataset.cursorSub;
        pillActive = true;
        ensureFrame();
        setPill((prev) =>
          prev?.label === nextLabel && prev?.sub === nextSub
            ? prev
            : { label: nextLabel, sub: nextSub },
        );
      } else if (pillActive) {
        pillActive = false;
        setPill(null);
      }
    };

    const onCustomPill = (event: Event) => {
      const detail = (event as CustomEvent<CursorPillPayload | null>).detail;
      externalRef.current = detail;
      pillActive = Boolean(detail);
      setPill(detail);
      if (pillActive) {
        ensureFrame();
      }
    };

    const onLeave = () => {
      externalRef.current = null;
      pillActive = false;
      pendingSurface = null;
      setPill(null);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener(CURSOR_EVENT, onCustomPill);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener(CURSOR_EVENT, onCustomPill);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div
      ref={pillRef}
      className={`vante-cursor-pill ${pill ? 'is-visible' : ''}`}
      aria-hidden="true"
    >
      {pill && (
        <>
          <span className="vante-cursor-dot" />
          <span className="vante-cursor-title">{pill.label}</span>
          {pill.sub && <span className="vante-cursor-sub">{pill.sub}</span>}
        </>
      )}
    </div>
  );
}
