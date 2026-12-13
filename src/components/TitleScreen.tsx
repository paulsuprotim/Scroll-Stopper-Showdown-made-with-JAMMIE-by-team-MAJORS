interface TitleScreenProps {
  onStart: () => void;
}

export function TitleScreen({ onStart }: TitleScreenProps) {
  return (
    <section
      aria-labelledby="game-title"
      className="w-full max-w-[560px] mx-auto flex flex-col items-center text-center pt-4 sm:pt-8 pb-6"
    >
      <div className="w-full rounded-[24px] bg-[#FFFFFF] border border-[#E3E5E8] shadow-[var(--lift-2)] px-6 py-8 sm:px-10 sm:py-10 flex flex-col items-center gap-6">
        {/* Official Jammie flat mascot artwork — unmodified */}
        <img
          src="/jammie/sticker-grin.svg"
          alt="Jammie mascot smiling"
          width={120}
          height={120}
          className="w-24 h-24 sm:w-28 sm:h-28 select-none"
        />

        <div className="flex flex-col items-center gap-3">
          <p className="font-mono-label text-[12px] text-[#696F79] tracking-normal">
            3 rounds · under 60 seconds · no signup
          </p>
          <h1
            id="game-title"
            className="font-display text-[52px] sm:text-[64px] text-[#0D0F12] lowercase text-balance"
          >
            scroll stopper showdown
          </h1>
          <p className="text-[16px] leading-[1.5] text-[#474C55] max-w-[38ch]">
            Two posts for the same product. Pick the one that actually makes you
            stop scrolling.
          </p>
        </div>

        <div className="w-full flex flex-col items-center gap-3 pt-1">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="min-h-[48px] min-w-[200px] px-8 py-3 rounded-[999px] bg-[#D7192F] hover:bg-[#B3122A] active:bg-[#9E0F1F] active:scale-[0.97] text-[#FFFFFF] font-semibold text-[16px] transition-all duration-100 cursor-pointer whitespace-nowrap"
          >
            let’s play
          </button>
          <p className="font-mono-label text-[12px] text-[#696F79]">
            press Enter or tap to start
          </p>
        </div>
      </div>
    </section>
  );
}
