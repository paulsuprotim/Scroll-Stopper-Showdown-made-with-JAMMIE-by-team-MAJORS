import { JammieMascot } from './JammieMascot';
import { ShowcaseCard3D } from './ShowcaseCard3D';

interface TitleScreenProps {
  onStart: () => void;
}

export function TitleScreen({ onStart }: TitleScreenProps) {
  return (
    <section
      aria-labelledby="game-title"
      className="w-full max-w-[560px] mx-auto flex flex-col items-center text-center pt-4 sm:pt-8 pb-6 gap-4"
    >
      <ShowcaseCard3D
        animateClassName="animate-result-pop"
        className="shadow-[var(--lift-2)] px-6 py-8 sm:px-10 sm:py-10 flex flex-col items-center gap-6"
      >
        {/* Official Jammie flat mascot sprite with lid hover lift, eye look-at, and tap reaction */}
        <div className="showcase-layer-hero">
          <JammieMascot
            pose="grin"
            initialMove="pop"
            label="Jammie mascot smiling"
            sizeClassName="w-24 h-24 sm:w-28 sm:h-28"
          />
        </div>

        <div className="showcase-layer-copy flex flex-col items-center gap-3">
          <p className="font-mono-label text-[12px] text-[#696F79] tracking-normal">
            scroll stopper showdown · under 60 seconds · no signup
          </p>
          <h1
            id="game-title"
            className="font-display text-[50px] sm:text-[62px] text-[#0D0F12] text-balance"
          >
            Can you spot the scroll-stopper?
          </h1>
          <p className="text-[16px] leading-[1.5] text-[#474C55] max-w-[38ch]">
            Three quick picks. See what catches your eye.
          </p>
        </div>

        <div className="showcase-layer-footer w-full flex flex-col items-center gap-3 pt-1">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="btn-3d-jam min-h-[48px] min-w-[216px] px-8 py-3 rounded-[999px] bg-[#D7192F] hover:bg-[#B3122A] active:bg-[#9E0F1F] text-[#FFFFFF] font-semibold text-[15px] tracking-[0.03em] cursor-pointer whitespace-nowrap"
          >
            PLAY 3 ROUNDS
          </button>
          <p className="font-mono-label text-[12px] text-[#696F79]">
            press Enter or tap to start
          </p>
        </div>
      </ShowcaseCard3D>

      <p className="text-[12px] text-[#696F79] max-w-[46ch]">
        Independent hackathon project for The Next Bet × Jammie, not an official Jammie feature.
      </p>
    </section>
  );
}
