import { useState } from 'react';
import { Check, Copy, Download, RotateCcw, Share2, ExternalLink } from 'lucide-react';
import type { HookTrait, ResultId, ResultProfile } from '../game/types';
import { buildShareUrl, getConfiguredWaitlistUrl } from '../game/rules';
import { downloadShareCardImage } from '../utils/shareCardImage';
import { soundEngine } from '../audio/soundEngine';
import { analyticsService } from '../analytics/analyticsService';
import { JammieMascot } from './JammieMascot';
import type { JammieMove, JammiePose } from './JammieMascot';
import { ShowcaseCard3D } from './ShowcaseCard3D';

interface ResultScreenProps {
  profile: ResultProfile;
  choices: readonly HookTrait[];
  isSharedEntry: boolean;
  onPlayAgain: () => void;
}

const RESULT_MASCOT_CONFIG: Record<
  ResultId,
  { pose: JammiePose; move: JammieMove }
> = {
  'curiosity-catcher': { pose: 'wink', move: 'wink' },
  'story-spotter': { pose: 'grin', move: 'pop' },
  'proof-hunter': { pose: 'done', move: 'done' },
  'pattern-mixer': { pose: 'laughing', move: 'laugh' },
};

export function ResultScreen({
  profile,
  choices,
  isSharedEntry,
  onPlayAgain,
}: ResultScreenProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [waitlistHint, setWaitlistHint] = useState(false);

  const waitlistUrl = getConfiguredWaitlistUrl();
  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const mascotConfig = RESULT_MASCOT_CONFIG[profile.id];

  const getShareHref = () => {
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://example.com/';
    return buildShareUrl(
      base,
      profile.id,
      choices,
      analyticsService.getSessionId()
    );
  };

  const shareHref = getShareHref();

  const handleCopyLink = async () => {
    soundEngine.play('spread');
    analyticsService.trackShareClick('copy_link', profile.id, true);
    try {
      await navigator.clipboard.writeText(shareHref);
      setCopyStatus('copied');
    } catch {
      try {
        const input = document.createElement('input');
        input.value = shareHref;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopyStatus('copied');
      } catch {
        setCopyStatus('error');
      }
    }
    window.setTimeout(() => setCopyStatus('idle'), 3200);
  };

  const handleNativeShare = async () => {
    soundEngine.play('spread');
    analyticsService.trackShareClick('native_share', profile.id, canNativeShare);
    if (!canNativeShare) {
      await handleCopyLink();
      return;
    }
    try {
      await navigator.share({
        title: `${profile.title} · Scroll Stopper Showdown`,
        text: `I got ${profile.title} on Scroll Stopper Showdown. Play 3 quick rounds to see yours.`,
        url: shareHref,
      });
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        await handleCopyLink();
      }
    }
  };

  const handleDownloadImage = async () => {
    if (downloadStatus === 'saving') return;
    soundEngine.play('spread');
    analyticsService.trackShareClick('download_image', profile.id, true);
    setDownloadStatus('saving');
    try {
      await downloadShareCardImage(profile, choices);
      setDownloadStatus('saved');
    } catch {
      setDownloadStatus('error');
    }
    window.setTimeout(() => setDownloadStatus('idle'), 3200);
  };

  const handleWaitlistOutboundClick = () => {
    analyticsService.trackJammieOutboundClick(waitlistUrl);
    if (!waitlistUrl) {
      setWaitlistHint((prev) => !prev);
    }
  };

  return (
    <section
      aria-labelledby="result-heading"
      className="w-full max-w-[560px] mx-auto flex flex-col gap-6 pt-2 pb-10"
    >
      {isSharedEntry && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-2">
          <p className="text-[14px] text-[#474C55]">
            A friend shared their result — ready for a fresh 3 rounds?
          </p>
          <button
            type="button"
            onClick={onPlayAgain}
            className="btn-3d-jam min-h-[44px] px-4 py-2 rounded-[999px] bg-[#D7192F] hover:bg-[#B3122A] text-[#FFFFFF] text-[13px] font-semibold tracking-[0.02em] whitespace-nowrap shrink-0 cursor-pointer"
          >
            PLAY 3 ROUNDS
          </button>
        </div>
      )}

      {/* Shareable Result Card with layered CSS 3D depth */}
      <ShowcaseCard3D
        testId="result-card"
        animateClassName="animate-result-pop"
        className="shadow-[var(--lift-stage)] p-6 sm:p-8 flex flex-col items-center text-center gap-5"
      >
        <div
          className="w-12 h-1.5 rounded-full"
          style={{ backgroundColor: profile.accentHex }}
          aria-hidden="true"
        />

        <p className="showcase-layer-copy font-mono-label text-[12px] text-[#696F79]">
          Scroll Stopper Showdown
        </p>

        {/* Official flat mascot sprite with one-shot reveal move, hover lid lift, eye look-at, and scoped jar burst */}
        <div className="showcase-layer-hero">
          <JammieMascot
            pose={mascotConfig.pose}
            initialMove={mascotConfig.move}
            burstOnMount={!isSharedEntry}
            label={`Jammie mascot for ${profile.title}`}
            sizeClassName="w-28 h-28 sm:w-32 sm:h-32"
          />
        </div>

        <div className="showcase-layer-copy flex flex-col items-center gap-2.5">
          <h1
            id="result-heading"
            className="font-display text-[52px] sm:text-[62px] text-[#0D0F12] text-balance"
          >
            {profile.title}
          </h1>
          <p className="text-[17px] leading-[1.5] text-[#23272E] max-w-[38ch]">
            {profile.shortDescription}
          </p>
        </div>

        {choices.length === 3 && (
          <p className="showcase-layer-copy font-mono-label text-[12px] text-[#696F79]">
            your 3 picks: {choices.join(' · ')}
          </p>
        )}

        <p className="showcase-layer-copy text-[13px] leading-[1.45] text-[#696F79] max-w-[40ch]">
          Reflects your three choices in this game, not a scientific test or performance prediction.
        </p>

        <div className="showcase-layer-footer w-full pt-4 border-t border-[#EDEFF1] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[13px] font-medium text-[#474C55]">
            Your turn — play 3 quick rounds and see what catches your eye.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <img
              src="/jammie/mark-lid.svg"
              alt=""
              width={20}
              height={20}
              aria-hidden="true"
              className="w-5 h-5"
            />
            <span className="text-[13px] font-bold text-[#B3122A] whitespace-nowrap">
              Made with Jammie
            </span>
          </div>
        </div>
      </ShowcaseCard3D>

      {/* Share & Replay Actions */}
      <div className="flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="btn-3d-jam min-h-[44px] px-5 py-2.5 rounded-[999px] bg-[#D7192F] hover:bg-[#B3122A] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>share result</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyLink}
            className={[
              'min-h-[44px] py-2.5 border text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap',
              canNativeShare
                ? 'px-4 rounded-[12px] bg-[#FFFFFF] border-[#E3E5E8] hover:border-[#0D0F12] text-[#0D0F12] transition-colors'
                : 'btn-3d-jam px-5 rounded-[999px] bg-[#D7192F] border-[#D7192F] hover:bg-[#B3122A] text-[#FFFFFF]',
            ].join(' ')}
          >
            {copyStatus === 'copied' ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>link copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>copy link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadImage}
            disabled={downloadStatus === 'saving'}
            className="min-h-[44px] px-4 py-2.5 rounded-[12px] bg-[#FFFFFF] border border-[#E3E5E8] hover:border-[#0D0F12] text-[#0D0F12] text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap disabled:opacity-60"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>
              {downloadStatus === 'saving'
                ? 'saving...'
                : downloadStatus === 'saved'
                  ? 'saved card'
                  : 'save image'}
            </span>
          </button>

          <button
            type="button"
            onClick={onPlayAgain}
            className="min-h-[44px] px-4 py-2.5 rounded-[12px] bg-[#F3F4F6] hover:bg-[#E8EAED] text-[#0D0F12] text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{isSharedEntry ? 'play now' : 'play again'}</span>
          </button>
        </div>

        <p className="text-[12px] text-[#696F79] text-center max-w-[46ch]">
          {canNativeShare
            ? 'Your link shares this result and starts a fresh game for friends.'
            : 'Native share is unavailable in this browser — copy the referral link or save the card image to share manually.'}
        </p>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {copyStatus === 'copied' ? 'Share link copied to clipboard.' : ''}
        {downloadStatus === 'saved' ? 'Result card image saved.' : ''}
      </p>

      {/* Jammie Context & Waitlist CTA */}
      <aside
        aria-label="About Jammie"
        className="rounded-[24px] bg-[#FFFFFF] border border-[#E3E5E8] p-6 flex flex-col items-start gap-4"
      >
        <div className="flex items-start gap-2.5">
          <img
            src="/jammie/mini-strawberry.svg"
            alt=""
            width={24}
            height={24}
            aria-hidden="true"
            className="w-6 h-6 mt-0.5 shrink-0"
          />
          <p className="text-[15px] leading-[1.5] text-[#23272E]">
            Jammie gives brands one place for their audience, voice, and competitor
            context.
          </p>
        </div>

        {waitlistUrl ? (
          <div className="flex flex-col items-start gap-2 max-w-full">
            <a
              href={waitlistUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWaitlistOutboundClick}
              className="btn-3d-ink min-h-[44px] max-w-full px-4 sm:px-5 py-2.5 rounded-[12px] bg-[#0D0F12] hover:bg-[#23272E] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span className="truncate">EXPLORE JAMMIE &amp; JOIN THE WAITLIST</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
            <p className="text-[12px] text-[#696F79]">
              Opens the external Jammie page in a new tab; only the outbound button click is counted here, not an actual visit or confirmed signup.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-2 max-w-full">
            <button
              type="button"
              onClick={handleWaitlistOutboundClick}
              className="btn-3d-ink min-h-[44px] max-w-full px-4 sm:px-5 py-2.5 rounded-[12px] bg-[#0D0F12] hover:bg-[#23272E] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span className="truncate">EXPLORE JAMMIE &amp; JOIN THE WAITLIST</span>
            </button>
            {waitlistHint && (
              <p className="font-mono-label text-[12px] text-[#696F79]">
                Outbound button click noted locally. Set JAMMIE_WAITLIST_URL in your environment to enable the external waitlist link (clicks are never counted as confirmed visits or signups).
              </p>
            )}
          </div>
        )}

        <p className="text-[12px] text-[#696F79]">
          Independent project for The Next Bet × Jammie hackathon, not an official Jammie feature.
        </p>
      </aside>
    </section>
  );
}
