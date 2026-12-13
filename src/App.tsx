import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { GAME_ROUNDS } from './game/data';
import {
  getResultProfile,
  parseShareParams,
  scoreChoices,
} from './game/rules';
import type { AdPost, GamePhase, HookTrait, ResultId } from './game/types';
import { soundEngine } from './audio/soundEngine';
import { analyticsService } from './analytics/analyticsService';
import { AdCard3D } from './components/AdCard3D';
import { JammieSpriteDefs } from './components/JammieSpriteDefs';
import { TitleScreen } from './components/TitleScreen';
import { ResultScreen } from './components/ResultScreen';

const TRANSITION_MS = 320;

export default function App() {
  const initialShared =
    typeof window !== 'undefined' ? parseShareParams(window.location.search) : null;
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [phase, setPhase] = useState<GamePhase>(() => {
    if (initialShared) return 'result';
    if (autostart) return 'playing';
    return 'title';
  });
  const [roundIndex, setRoundIndex] = useState<number>(0);
  const [choices, setChoices] = useState<HookTrait[]>(
    initialShared?.choices ?? []
  );
  const [resultId, setResultId] = useState<ResultId | null>(
    initialShared?.resultId ?? null
  );
  const [isSharedEntry, setIsSharedEntry] = useState<boolean>(
    Boolean(initialShared)
  );
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    soundEngine.isEnabled()
  );

  // Preserve referral origin across the friend's fresh 3-round playthrough
  const activeReferralRef = useRef<{
    referredResultId: ResultId;
    referralCode: string | null;
  } | null>(
    initialShared
      ? {
          referredResultId: initialShared.resultId,
          referralCode: initialShared.referralCode,
        }
      : null
  );

  const pendingTimerRef = useRef<number | null>(null);
  const pendingAdvanceRef = useRef<(() => void) | null>(null);

  const clearPendingTransition = useCallback(() => {
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    pendingAdvanceRef.current = null;
  }, []);

  useEffect(() => {
    document.body.dataset.state = phase;
  }, [phase]);

  // Record anonymous page view and referral visit once on mount
  useEffect(() => {
    const currentPath =
      typeof window !== 'undefined' ? window.location.pathname : '/';
    analyticsService.trackPageView(currentPath, Boolean(initialShared));
    if (initialShared) {
      analyticsService.trackReferralVisit(
        initialShared.resultId,
        initialShared.referralCode
      );
    }
    if (autostart) {
      analyticsService.trackGameStart(Boolean(initialShared));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
      }
    };
  }, []);

  const handleToggleSound = () => {
    const next = soundEngine.toggle();
    setSoundEnabled(next);
    if (next) {
      soundEngine.play('select');
    }
  };

  const handleStartGame = useCallback(() => {
    clearPendingTransition();
    soundEngine.play('sweep');
    analyticsService.trackGameStart(Boolean(activeReferralRef.current));

    if (typeof window !== 'undefined' && window.location.search) {
      const cleanUrl = `${window.location.pathname}`;
      window.history.replaceState({}, '', cleanUrl);
    }

    setChoices([]);
    setResultId(null);
    setRoundIndex(0);
    setSelectedPostId(null);
    setIsSharedEntry(false);
    setPhase('playing');
  }, [clearPendingTransition]);

  const handleSelectPost = useCallback(
    (post: AdPost) => {
      // Allow interrupting an in-flight transition cleanly without double-advancing
      if (pendingAdvanceRef.current) {
        const finishNow = pendingAdvanceRef.current;
        clearPendingTransition();
        finishNow();
        return;
      }

      if (phase !== 'playing') return;

      const currentRound = GAME_ROUNDS[roundIndex];
      if (!currentRound) return;

      const nextChoices = [...choices, post.trait];
      setSelectedPostId(post.id);
      soundEngine.play('select');
      analyticsService.trackChoiceSelected(
        currentRound.roundNumber,
        post.id,
        post.trait
      );

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const delay = reducedMotion ? 110 : TRANSITION_MS;

      const commitStep = () => {
        pendingTimerRef.current = null;
        pendingAdvanceRef.current = null;
        setSelectedPostId(null);

        if (nextChoices.length >= GAME_ROUNDS.length) {
          const finalResult = scoreChoices(nextChoices);
          setChoices(nextChoices);
          setResultId(finalResult);
          setIsSharedEntry(false);
          setPhase('result');
          soundEngine.play('done-bounce');
          analyticsService.trackGameCompleted(finalResult, nextChoices);
          if (activeReferralRef.current) {
            analyticsService.trackReferralGameCompleted(
              activeReferralRef.current.referredResultId,
              activeReferralRef.current.referralCode,
              finalResult
            );
            activeReferralRef.current = null;
          }
        } else {
          setChoices(nextChoices);
          setRoundIndex((idx) => idx + 1);
          soundEngine.play('step');
        }
      };

      pendingAdvanceRef.current = commitStep;
      pendingTimerRef.current = window.setTimeout(commitStep, delay);
    },
    [choices, clearPendingTransition, phase, roundIndex]
  );

  // Keyboard shortcuts: Enter/Space on title, 1/2/Arrows during play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (phase === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          const activeTag = document.activeElement?.tagName;
          if (activeTag === 'BUTTON' || activeTag === 'A') return;
          e.preventDefault();
          handleStartGame();
        }
        return;
      }

      if (phase === 'playing') {
        const round = GAME_ROUNDS[roundIndex];
        if (!round) return;
        if (e.key === '1' || e.key === 'ArrowLeft') {
          e.preventDefault();
          handleSelectPost(round.posts[0]);
        } else if (e.key === '2' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleSelectPost(round.posts[1]);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectPost, handleStartGame, phase, roundIndex]);

  const currentRound = GAME_ROUNDS[roundIndex];
  const activeProfile = resultId ? getResultProfile(resultId) : null;

  return (
    <div className="min-h-dvh flex flex-col bg-[#EEF0F2] text-[#0D0F12] px-4 sm:px-6 pt-[max(12px,var(--safe-t))] pb-[max(16px,var(--safe-b))]">
      <JammieSpriteDefs />
      {/* Compact game shell top bar */}
      <header className="w-full max-w-[920px] mx-auto flex items-center justify-between gap-4 py-1 sm:py-2">
        <button
          type="button"
          onClick={handleStartGame}
          aria-label="Restart Scroll Stopper Showdown"
          className="min-h-[48px] flex items-center gap-3 rounded-[12px] px-2 -ml-2 hover:bg-[#E8EAED] transition-colors cursor-pointer shrink-0"
        >
          <img
            src="/jammie/lockup-o1.svg"
            alt="jammie"
            className="h-12 w-auto"
          />
          <span className="font-mono-label text-[12px] text-[#696F79] hidden sm:inline">
            Scroll Stopper Showdown
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {phase === 'playing' && (
            <button
              type="button"
              onClick={handleStartGame}
              aria-label="Restart game"
              className="min-h-[44px] min-w-[44px] px-3 rounded-[12px] bg-[#FFFFFF] border border-[#E3E5E8] hover:border-[#0D0F12] text-[#23272E] text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">restart</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="min-h-[44px] min-w-[44px] px-3 rounded-[12px] bg-[#FFFFFF] border border-[#E3E5E8] hover:border-[#0D0F12] text-[#23272E] text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#0D0F12]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#696F79]" aria-hidden="true" />
            )}
            <span>{soundEnabled ? 'sound on' : 'sound off'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[920px] mx-auto flex flex-col justify-center py-3 sm:py-6">
        {phase === 'title' && <TitleScreen onStart={handleStartGame} />}

        {phase === 'playing' && currentRound && (
          <section
            aria-labelledby="round-prompt"
            className="w-full flex flex-col gap-5 sm:gap-6"
          >
            {/* Round header & single prompt */}
            <div className="flex flex-col items-center text-center gap-2">
              <div className="flex items-center gap-3">
                <span
                  data-testid="round-indicator"
                  className="font-mono-label text-[12px] text-[#474C55]"
                >
                  Round {currentRound.roundNumber}/{GAME_ROUNDS.length}
                </span>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {GAME_ROUNDS.map((r, idx) => (
                    <span
                      key={r.roundNumber}
                      className={[
                        'h-1.5 rounded-full transition-all duration-200',
                        idx === roundIndex
                          ? 'w-6 bg-[#D7192F]'
                          : idx < roundIndex
                            ? 'w-2.5 bg-[#0D0F12]'
                            : 'w-2.5 bg-[#D9DCE1]',
                      ].join(' ')}
                    />
                  ))}
                </div>
              </div>

              <h1
                id="round-prompt"
                className="font-display text-[42px] sm:text-[54px] text-[#0D0F12] text-balance"
              >
                Which one would make you stop scrolling?
              </h1>

              <p className="text-[15px] text-[#474C55]">
                <span className="font-semibold text-[#0D0F12]">
                  {currentRound.productName}
                </span>{' '}
                <span aria-hidden="true">·</span> {currentRound.productLine}
              </p>
            </div>

            {/* Two-card stage */}
            <div
              key={currentRound.roundNumber}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-stretch"
            >
              {currentRound.posts.map((post, idx) => {
                const choiceState =
                  selectedPostId === null
                    ? 'idle'
                    : selectedPostId === post.id
                      ? 'selected'
                      : 'dismissed';
                return (
                  <AdCard3D
                    key={post.id}
                    post={post}
                    optionIndex={idx as 0 | 1}
                    choiceState={choiceState}
                    disabled={false}
                    onSelect={handleSelectPost}
                  />
                );
              })}
            </div>
          </section>
        )}

        {phase === 'result' && activeProfile && (
          <ResultScreen
            profile={activeProfile}
            choices={choices}
            isSharedEntry={isSharedEntry}
            onPlayAgain={handleStartGame}
          />
        )}
      </main>
    </div>
  );
}
