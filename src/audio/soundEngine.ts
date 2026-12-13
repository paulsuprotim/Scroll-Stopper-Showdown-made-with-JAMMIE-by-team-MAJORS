export type SoundCue = 'select' | 'step' | 'sweep' | 'done-bounce' | 'spread';

const SOUND_STORAGE_KEY = 'jammie_sss_sound_enabled';
const DEFAULT_VOLUME = 0.34;

const CUE_PATHS: Record<SoundCue, string> = {
  select: '/sfx/select.mp3',
  step: '/sfx/step.mp3',
  sweep: '/sfx/sweep.mp3',
  'done-bounce': '/sfx/done-bounce.mp3',
  spread: '/sfx/spread.mp3',
};

class SoundEngine {
  private enabled: boolean;
  private initialized = false;
  private pool: Partial<Record<SoundCue, HTMLAudioElement>> = {};
  private visibilityBound = false;

  constructor() {
    this.enabled = this.loadPreference();
    this.bindVisibilityHandler();
  }

  private loadPreference(): boolean {
    if (typeof window === 'undefined') {
      return true;
    }
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      if (saved === 'false') {
        return false;
      }
      return true;
    } catch {
      return true;
    }
  }

  private savePreference(value: boolean): void {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(value));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  private bindVisibilityHandler(): void {
    if (typeof document === 'undefined' || this.visibilityBound) {
      return;
    }
    this.visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.silenceAll();
      }
    });
  }

  private initPool(): void {
    if (this.initialized || typeof window === 'undefined') {
      return;
    }
    this.initialized = true;
    (Object.keys(CUE_PATHS) as SoundCue[]).forEach((cue) => {
      const audio = new Audio(CUE_PATHS[cue]);
      audio.preload = 'auto';
      audio.volume = DEFAULT_VOLUME;
      this.pool[cue] = audio;
    });
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    this.savePreference(next);
    if (!next) {
      this.silenceAll();
    } else {
      this.initPool();
    }
  }

  public toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next);
    return next;
  }

  public silenceAll(): void {
    Object.values(this.pool).forEach((audio) => {
      if (!audio) return;
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignore media reset errors
      }
    });
  }

  /**
   * Must only be called from direct tap/click/key interactions, never hover.
   */
  public play(cue: SoundCue): void {
    if (!this.enabled) {
      return;
    }
    if (typeof document !== 'undefined' && document.hidden) {
      return;
    }
    this.initPool();
    const audio = this.pool[cue];
    if (!audio) {
      return;
    }
    try {
      audio.volume = DEFAULT_VOLUME;
      audio.currentTime = 0;
      const promise = audio.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {
          // Ignore autoplay/gesture edge errors quietly
        });
      }
    } catch {
      // Never block UI on audio playback failure
    }
  }
}

export const soundEngine = new SoundEngine();
