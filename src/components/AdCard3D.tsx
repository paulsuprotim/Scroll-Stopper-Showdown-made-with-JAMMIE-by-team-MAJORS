import { useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import type { AdPost } from '../game/types';
import { AdArtwork } from './AdArtwork';

interface AdCard3DProps {
  post: AdPost;
  optionIndex: 0 | 1;
  choiceState: 'idle' | 'selected' | 'dismissed';
  disabled: boolean;
  onSelect: (post: AdPost) => void;
}

const MAX_TILT_DEG = 3.8;

function isReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function AdCard3D({
  post,
  optionIndex,
  choiceState,
  disabled,
  onSelect,
}: AdCard3DProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [isPressed, setIsPressed] = useState(false);

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || choiceState !== 'idle' || e.pointerType !== 'mouse') {
      return;
    }
    if (isReducedMotion()) {
      return;
    }
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 2 * MAX_TILT_DEG;
    const rx = -(py - 0.5) * 2 * MAX_TILT_DEG;
    setTilt({ rx, ry });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0 });
    setIsPressed(false);
  };

  const shortcutNumber = optionIndex + 1;
  const reduced = isReducedMotion();
  const isTilted =
    choiceState === 'idle' && !reduced && (tilt.rx !== 0 || tilt.ry !== 0);

  const stageVars = {
    '--card-rx': isTilted ? `${tilt.rx.toFixed(2)}deg` : '0deg',
    '--card-ry': isTilted ? `${tilt.ry.toFixed(2)}deg` : '0deg',
  } as CSSProperties;

  const entryAnimClass =
    optionIndex === 0
      ? 'animate-pair-enter-item'
      : 'animate-pair-enter-item-delayed';

  return (
    <div
      ref={stageRef}
      style={stageVars}
      className={`card-stage relative w-full flex ${entryAnimClass}`}
    >
      {choiceState !== 'dismissed' && (
        <div
          className="card-floor-shadow"
          style={
            choiceState === 'selected'
              ? { opacity: 0.95, transform: 'translateZ(-26px) translateY(8px) scale(1.01)' }
              : undefined
          }
          aria-hidden="true"
        />
      )}

      <button
        type="button"
        disabled={disabled}
        data-choice-state={choiceState}
        data-post-id={post.id}
        aria-label={`Option ${shortcutNumber}: ${post.headline}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        onPointerDown={() => {
          if (!disabled) setIsPressed(true);
        }}
        onPointerUp={() => setIsPressed(false)}
        onPointerCancel={() => setIsPressed(false)}
        onClick={() => onSelect(post)}
        style={
          choiceState === 'idle' && isPressed && !reduced
            ? { transform: 'scale(0.97) translateZ(0)' }
            : undefined
        }
        className={[
          'ad-card-3d group relative w-full text-left rounded-[24px] bg-[#FFFFFF] border-2',
          'p-3.5 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4 cursor-pointer',
          'min-h-[44px] shadow-[var(--lift-2)]',
          choiceState === 'selected'
            ? 'border-[#D7192F]'
            : 'border-[#E3E5E8] hover:border-[#0D0F12]',
          'disabled:cursor-default',
        ].join(' ')}
      >
        <div className="flex flex-col gap-2.5 sm:gap-3">
          {/* Clean unboxed metadata row */}
          <div className="ad-layer-copy flex items-center justify-between gap-2 text-[12px] text-[#696F79] font-mono-label">
            <div className="flex items-center gap-1.5 min-w-0 truncate">
              <span className="text-[#23272E] font-medium truncate">
                {post.handle}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{post.formatLabel}</span>
            </div>
            <span
              aria-hidden="true"
              className="hidden md:inline shrink-0 text-[#474C55] font-mono-label"
            >
              [{shortcutNumber}]
            </span>
          </div>

          {/* Elevated 3D artwork stage inside card */}
          <div className="ad-layer-media w-full aspect-[360/152] sm:aspect-[360/190] rounded-[14px] overflow-hidden border border-[#EDEFF1] bg-[#EEF0F2] shadow-[var(--lift-1)]">
            <AdArtwork artwork={post.artwork} />
          </div>

          {/* Post copy */}
          <div className="ad-layer-copy flex flex-col gap-1 pt-0.5">
            <h2 className="text-[18px] sm:text-[20px] font-bold leading-[1.22] text-[#0D0F12] tracking-[-0.01em]">
              {post.headline}
            </h2>
            <p className="text-[14px] sm:text-[15px] leading-[1.42] text-[#474C55]">
              {post.body}
            </p>
          </div>
        </div>

        {/* Bottom selection cue */}
        <div className="ad-layer-footer pt-2 border-t border-[#EDEFF1] flex items-center justify-between gap-3">
          <span className="text-[13px] font-semibold text-[#23272E] truncate">
            {post.ctaLabel}
          </span>
          <span
            className={[
              'text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors',
              choiceState === 'selected'
                ? 'text-[#B3122A] animate-stamp-pop'
                : 'text-[#696F79] group-hover:text-[#0D0F12]',
            ].join(' ')}
          >
            {choiceState === 'selected' ? 'picked' : 'stop here'}
          </span>
        </div>
      </button>
    </div>
  );
}
