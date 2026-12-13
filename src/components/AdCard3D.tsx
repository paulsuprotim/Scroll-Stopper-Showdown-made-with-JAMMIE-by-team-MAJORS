import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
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

export function AdCard3D({
  post,
  optionIndex,
  choiceState,
  disabled,
  onSelect,
}: AdCard3DProps) {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [isPressed, setIsPressed] = useState(false);

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || choiceState !== 'idle' || e.pointerType !== 'mouse') {
      return;
    }
    if (prefersReducedMotion()) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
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
  const inlineTransform =
    choiceState === 'idle' && !prefersReducedMotion()
      ? isPressed
        ? 'scale(0.97)'
        : tilt.rx !== 0 || tilt.ry !== 0
          ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-2px)`
          : undefined
      : undefined;

  return (
    <button
      ref={cardRef}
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
      style={inlineTransform ? { transform: inlineTransform } : undefined}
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
        <div className="flex items-center justify-between gap-2 text-[12px] text-[#696F79] font-mono-label">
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

        {/* Visual stage inside card */}
        <div className="w-full aspect-[360/152] sm:aspect-[360/190] rounded-[14px] overflow-hidden border border-[#EDEFF1] bg-[#EEF0F2]">
          <AdArtwork artwork={post.artwork} />
        </div>

        {/* Post copy */}
        <div className="flex flex-col gap-1 pt-0.5">
          <h2 className="text-[18px] sm:text-[20px] font-bold leading-[1.22] text-[#0D0F12] tracking-[-0.01em]">
            {post.headline}
          </h2>
          <p className="text-[14px] sm:text-[15px] leading-[1.42] text-[#474C55]">
            {post.body}
          </p>
        </div>
      </div>

      {/* Bottom selection cue */}
      <div className="pt-2 border-t border-[#EDEFF1] flex items-center justify-between gap-3">
        <span className="text-[13px] font-semibold text-[#23272E] truncate">
          {post.ctaLabel}
        </span>
        <span
          className={[
            'text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors',
            choiceState === 'selected'
              ? 'text-[#B3122A]'
              : 'text-[#696F79] group-hover:text-[#0D0F12]',
          ].join(' ')}
        >
          {choiceState === 'selected' ? 'picked' : 'stop here'}
        </span>
      </div>
    </button>
  );
}
