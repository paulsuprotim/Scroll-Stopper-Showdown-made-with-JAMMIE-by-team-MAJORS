import { useState } from 'react';
import { Check, Copy, Download, RotateCcw, Share2, ExternalLink } from 'lucide-react';
import type { HookTrait, ResultProfile } from '../game/types';
import { buildShareUrl, getConfiguredWaitlistUrl } from '../game/rules';
import { downloadShareCardImage } from '../utils/shareCardImage';
import { soundEngine } from '../audio/soundEngine';

interface ResultScreenProps {
  profile: ResultProfile;
  choices: readonly HookTrait[];
  isSharedEntry: boolean;
  onPlayAgain: () => void;
}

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

  const getShareHref = () => {
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://example.com/';
    return buildShareUrl(base, profile.id, choices);
  };

  const handleCopyLink = async () => {
    soundEngine.play('spread');
    const url = getShareHref();
    try {
      await navigator.clipboard.writeText(url);
      setCopyStatus('copied');
    } catch {
      try {
        const input = document.createElement('input');
        input.value = url;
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
    const url = getShareHref();
    if (!canNativeShare) {
      await handleCopyLink();
      return;
    }
    try {
      await navigator.share({
        title: `${profile.title} · Scroll Stopper Showdown`,
        text: `I got ${profile.title}. See what stops your scroll in under a minute.`,
        url,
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
    setDownloadStatus('saving');
    try {
      await downloadShareCardImage(profile, choices);
      setDownloadStatus('saved');
    } catch {
      setDownloadStatus('error');
    }
    window.setTimeout(() => setDownloadStatus('idle'), 3200);
  };

  return (
    <section
      aria-labelledby="result-heading"
      className="w-full max-w-[560px] mx-auto flex flex-col gap-6 pt-2 pb-10"
    >
      {isSharedEntry && (
        <div className="flex items-center justify-between gap-3 px-2">
          <p className="text-[14px] text-[#474C55]">
            A friend shared their scroll-stopper result.
          </p>
          <button
            type="button"
            onClick={onPlayAgain}
            className="min-h-[44px] px-4 py-2 rounded-[999px] bg-[#D7192F] hover:bg-[#B3122A] text-[#FFFFFF] text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            play for yourself
          </button>
        </div>
      )}

      {/* Shareable Result Card */}
      <article
        data-testid="result-card"
        className="animate-result-pop rounded-[24px] bg-[#FFFFFF] border border-[#E3E5E8] shadow-[var(--lift-stage)] p-6 sm:p-8 flex flex-col items-center text-center gap-5"
      >
        <div className="w-12 h-1.5 rounded-full bg-[#D7192F]" aria-hidden="true" />

        <p className="font-mono-label text-[12px] text-[#696F79]">
          scroll stopper showdown
        </p>

        {/* Official flat mascot sticker — unmodified */}
        <img
          src={profile.mascotAsset}
          alt={`Jammie mascot for ${profile.title}`}
          width={128}
          height={128}
          className="w-28 h-28 sm:w-32 sm:h-32 select-none"
        />

        <div className="flex flex-col items-center gap-2.5">
          <h1
            id="result-heading"
            className="font-display text-[52px] sm:text-[62px] text-[#0D0F12] lowercase text-balance"
          >
            {profile.title}
          </h1>
          <p className="text-[17px] leading-[1.5] text-[#23272E] max-w-[38ch]">
            {profile.shortDescription}
          </p>
        </div>

        {choices.length === 3 && (
          <p className="font-mono-label text-[12px] text-[#696F79]">
            your 3 picks: {choices.join(' · ')}
          </p>
        )}

        <p className="text-[13px] leading-[1.45] text-[#696F79] max-w-[40ch]">
          {profile.reflectionNote}
        </p>

        <div className="w-full pt-4 border-t border-[#EDEFF1] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[13px] font-medium text-[#474C55]">
            Your turn — see what stops your scroll in under a minute.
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
      </article>

      {/* Share & Replay Actions */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="min-h-[44px] px-5 py-2.5 rounded-[999px] bg-[#D7192F] hover:bg-[#B3122A] active:scale-[0.97] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-all duration-100 whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
            <span>share result</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleCopyLink}
          className={[
            'min-h-[44px] px-4 py-2.5 rounded-[12px] border text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap',
            canNativeShare
              ? 'bg-[#FFFFFF] border-[#E3E5E8] hover:border-[#0D0F12] text-[#0D0F12]'
              : 'bg-[#D7192F] border-[#D7192F] hover:bg-[#B3122A] text-[#FFFFFF] rounded-[999px] px-5',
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

      {/* Jammie Context & Waitlist CTA */}
      <aside
        aria-label="About Jammie"
        className="rounded-[24px] bg-[#FFFFFF] border border-[#E3E5E8] p-6 flex flex-col items-start gap-4"
      >
        <div className="flex items-center gap-2.5">
          <img
            src="/jammie/mini-strawberry.svg"
            alt=""
            width={24}
            height={24}
            aria-hidden="true"
            className="w-6 h-6"
          />
          <p className="text-[15px] leading-[1.5] text-[#23272E]">
            jammie gives brands one place for their audience, voice, and competitor
            context.
          </p>
        </div>

        {waitlistUrl ? (
          <a
            href={waitlistUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#0D0F12] hover:bg-[#23272E] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <span>Explore Jammie &amp; Join the Waitlist</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        ) : (
          <div className="flex flex-col items-start gap-2">
            <button
              type="button"
              onClick={() => setWaitlistHint((prev) => !prev)}
              className="min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#0D0F12] hover:bg-[#23272E] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Explore Jammie &amp; Join the Waitlist</span>
            </button>
            {waitlistHint && (
              <p className="font-mono-label text-[12px] text-[#696F79]">
                Configure JAMMIE_WAITLIST_URL in your environment to set the waitlist destination.
              </p>
            )}
          </div>
        )}
      </aside>
    </section>
  );
}
