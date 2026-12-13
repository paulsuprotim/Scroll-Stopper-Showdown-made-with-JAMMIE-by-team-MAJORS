import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { soundEngine } from '../audio/soundEngine';

export type JammiePose = 'grin' | 'wink' | 'done' | 'laughing' | 'celebrating';
export type JammieMove = 'pop' | 'done' | 'wink' | 'laugh' | 'celebrate' | 'idle';

interface JammieMascotProps {
  pose: JammiePose;
  initialMove?: JammieMove;
  burstOnMount?: boolean;
  label: string;
  sizeClassName?: string;
}

const BURST_COLORS = [
  '#E8465A',
  '#F5A54A',
  '#F28C1B',
  '#FFE08A',
  '#5B2C8A',
  '#B9A3E3',
];

interface BurstParticle {
  id: number;
  x: string;
  y: string;
  r: string;
  d: string;
  color: string;
  kind: 'crumb' | 'star' | 'drop';
}

function createBurstParticles(seedOffset: number): BurstParticle[] {
  const particles: BurstParticle[] = [];
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2 + seedOffset * 0.2;
    const dist = 42 + ((i * 37) % 44);
    const kind = i % 5 === 0 ? 'star' : i % 3 === 0 ? 'crumb' : 'drop';
    particles.push({
      id: i,
      x: `${(Math.cos(angle) * dist).toFixed(1)}px`,
      y: `${(Math.sin(angle) * dist - 18).toFixed(1)}px`,
      r: `${(i * 71) % 360}deg`,
      d: `${((i * 43) % 150) / 1000}s`,
      color: BURST_COLORS[i % BURST_COLORS.length],
      kind,
    });
  }
  return particles;
}

function isReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function JammieMascot({
  pose,
  initialMove = 'pop',
  burstOnMount = false,
  label,
  sizeClassName = 'w-28 h-28 sm:w-32 sm:h-32',
}: JammieMascotProps) {
  const stageRef = useRef<HTMLButtonElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [activeMove, setActiveMove] = useState<JammieMove>(initialMove);
  const [moveKey, setMoveKey] = useState<number>(0);
  const [burstKey, setBurstKey] = useState<number>(burstOnMount ? 1 : 0);
  const tapCountRef = useRef<number>(0);

  // Sync entrance pose & move when prop changes (e.g. new result)
  useEffect(() => {
    setActiveMove(initialMove);
    setMoveKey((k) => k + 1);
    if (burstOnMount && !isReducedMotion()) {
      setBurstKey((k) => k + 1);
    }
  }, [pose, initialMove, burstOnMount]);

  // Clear scoped jar confetti after 1.4s
  useEffect(() => {
    if (burstKey === 0) return;
    const timer = window.setTimeout(() => setBurstKey(0), 1400);
    return () => window.clearTimeout(timer);
  }, [burstKey]);

  // Official Jammie eye tracking (useLook): max ±3px horizontal, ±2px vertical
  useEffect(() => {
    const stageEl = stageRef.current;
    const hostEl = stageEl?.closest('[data-mascot-stage]') ?? stageEl;
    if (!hostEl || !svgRef.current) return;

    const handlePointerMove = (e: Event) => {
      const pe = e as PointerEvent;
      if (pe.pointerType !== 'mouse' || isReducedMotion() || !svgRef.current) {
        return;
      }
      const rect = svgRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dx =
        (pe.clientX - (rect.left + rect.width / 2)) /
        Math.max(200, rect.width * 2);
      const dy =
        (pe.clientY - (rect.top + rect.height / 2)) /
        Math.max(200, rect.height * 2);
      const clampedX = Math.max(-1, Math.min(1, dx)) * 3;
      const clampedY = Math.max(-1, Math.min(1, dy)) * 2;
      svgRef.current.style.setProperty('--jm-look-x', `${clampedX.toFixed(2)}px`);
      svgRef.current.style.setProperty('--jm-look-y', `${clampedY.toFixed(2)}px`);
    };

    const handlePointerLeave = () => {
      svgRef.current?.style.removeProperty('--jm-look-x');
      svgRef.current?.style.removeProperty('--jm-look-y');
    };

    hostEl.addEventListener('pointermove', handlePointerMove);
    hostEl.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      hostEl.removeEventListener('pointermove', handlePointerMove);
      hostEl.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  const handleInteract = () => {
    soundEngine.play('select');
    if (isReducedMotion()) return;
    const moves: JammieMove[] = ['wink', 'pop', 'celebrate'];
    const nextMove = moves[tapCountRef.current % moves.length];
    tapCountRef.current += 1;
    setActiveMove(nextMove);
    setMoveKey((k) => k + 1);
    if (nextMove === 'celebrate') {
      setBurstKey((k) => k + 1);
    }
  };

  const reduced = isReducedMotion();
  const moveClass = reduced ? 'jm-still' : `jm-${activeMove}`;
  const mascotStyle = {
    '--jam': '#E8465A',
    '--lid': '#F5A54A',
    '--ink': '#5A1E2B',
    '--halo': '#FFF4E2',
    '--drawn-e8465a': '#E8465A',
    '--drawn-5a1e2b': '#5A1E2B',
    '--drawn-c98a3d': '#C98A3D',
    '--drawn-ffe08a': '#FFE08A',
  } as CSSProperties;

  const particles =
    burstKey > 0 && !reduced ? createBurstParticles(burstKey) : [];

  return (
    <button
      ref={stageRef}
      type="button"
      onClick={handleInteract}
      aria-label={`${label} — tap to say hi`}
      className={[
        'relative inline-flex items-center justify-center rounded-[18px]',
        'bg-transparent border-0 p-1 cursor-pointer select-none',
        'min-w-[44px] min-h-[44px]',
        sizeClassName,
      ].join(' ')}
    >
      {particles.length > 0 && (
        <span className="jm-burst -inset-3 rounded-[20px]" aria-hidden="true">
          {particles.map((p) => (
            <i
              key={p.id}
              className={p.kind === 'drop' ? undefined : p.kind}
              style={
                {
                  '--x': p.x,
                  '--y': p.y,
                  '--r': p.r,
                  '--d': p.d,
                  '--c': p.color,
                  background: p.color,
                } as CSSProperties
              }
            />
          ))}
        </span>
      )}

      <svg
        ref={svgRef}
        key={moveKey}
        viewBox="0 0 156 180"
        className={`w-full h-full jm-touch ${moveClass}`}
        style={mascotStyle}
        role="img"
        aria-label={label}
      >
        <use href={`#jm-${pose}`} />
      </svg>
    </button>
  );
}
