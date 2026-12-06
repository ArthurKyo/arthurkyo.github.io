import { ReactNode, useEffect, useRef } from 'react';

interface TiltStage3DProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  disabled?: boolean;
}

export function TiltStage3D({
  children,
  className = '',
  maxTilt = 6,
  disabled = false,
}: TiltStage3DProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || disabled) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reducedMotion || !finePointer) return;

    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let glareX = 50;
    let glareY = 50;
    let active = false;

    const tick = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;

      el.style.setProperty('--tilt-x', `${currentX.toFixed(3)}deg`);
      el.style.setProperty('--tilt-y', `${currentY.toFixed(3)}deg`);
      el.style.setProperty('--glare-x', `${glareX.toFixed(1)}%`);
      el.style.setProperty('--glare-y', `${glareY.toFixed(1)}%`);

      const settled =
        Math.abs(targetX - currentX) < 0.015 && Math.abs(targetY - currentY) < 0.015;

      if (!settled) {
        frameRef.current = window.requestAnimationFrame(tick);
      } else {
        if (!active) {
          el.style.setProperty('--tilt-x', '0deg');
          el.style.setProperty('--tilt-y', '0deg');
        }
        frameRef.current = 0;
      }
    };

    const ensureLoop = () => {
      if (!frameRef.current) {
        frameRef.current = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;

      active = true;
      targetY = (nx - 0.5) * 2 * maxTilt;
      targetX = -(ny - 0.5) * 2 * maxTilt;
      glareX = nx * 100;
      glareY = ny * 100;
      ensureLoop();
    };

    const onPointerLeave = () => {
      active = false;
      targetX = 0;
      targetY = 0;
      ensureLoop();
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      window.cancelAnimationFrame(frameRef.current);
      el.style.setProperty('--tilt-x', '0deg');
      el.style.setProperty('--tilt-y', '0deg');
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [disabled, maxTilt]);

  return (
    <div ref={stageRef} className={`tilt-stage-3d ${className}`}>
      <div className="tilt-stage-inner">
        {children}
        <div className="tilt-stage-border-glow" aria-hidden="true" />
        <div className="tilt-stage-sheen" aria-hidden="true" />
      </div>
    </div>
  );
}
