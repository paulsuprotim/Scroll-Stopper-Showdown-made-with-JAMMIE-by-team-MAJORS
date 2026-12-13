import { useRef, useState } from 'react';
import type { CSSProperties, PointerEvent, ReactNode } from 'react';

interface ShowcaseCard3DProps {
  children: ReactNode;
  className?: string;
  animateClassName?: string;
  maxTiltDeg?: number;
  testId?: string;
  ariaLabel?: string;
}

function isReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function ShowcaseCard3D({
  children,
  className = '',
  animateClassName = '',
  maxTiltDeg = 3.2,
  testId,
  ariaLabel,
}: ShowcaseCard3DProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || isReducedMotion()) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 2 * maxTiltDeg;
    const rx = -(py - 0.5) * 2 * maxTiltDeg;
    setTilt({ rx, ry });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const tiltVars = {
    '--card-rx': `${tilt.rx.toFixed(2)}deg`,
    '--card-ry': `${tilt.ry.toFixed(2)}deg`,
  } as CSSProperties;

  return (
    <div
      ref={stageRef}
      data-mascot-stage="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      style={tiltVars}
      className={`card-stage relative w-full ${animateClassName}`}
    >
      <div className="card-floor-shadow" aria-hidden="true" />
      <article
        data-testid={testId}
        aria-label={ariaLabel}
        className={[
          'showcase-card-3d relative w-full rounded-[24px] bg-[#FFFFFF] border border-[#E3E5E8]',
          className,
        ].join(' ')}
      >
        {children}
      </article>
    </div>
  );
}
