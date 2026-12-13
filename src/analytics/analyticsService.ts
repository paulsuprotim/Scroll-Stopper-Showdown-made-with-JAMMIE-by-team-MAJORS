import type { HookTrait, ResultId } from '../game/types';

export type AnalyticsEventName =
  | 'page_view'
  | 'game_start'
  | 'choice_selected'
  | 'game_completed'
  | 'share_click'
  | 'referral_visit'
  | 'referral_game_completed'
  | 'jammie_outbound_click';

export type ShareMethod = 'native_share' | 'copy_link' | 'download_image';

export interface AnalyticsEvent {
  id: string;
  name: AnalyticsEventName;
  timestamp: string;
  sessionId: string;
  properties: Record<string, string | number | boolean | null>;
}

export interface AnalyticsSnapshot {
  storageScope: 'browser_local_only' | 'configured_endpoint';
  isSharedAnalytics: false;
  isDemoLocalStorage: true;
  sessionId: string;
  events: readonly AnalyticsEvent[];
  summary: {
    pageViews: number;
    gameStarts: number;
    completedGames: number;
    selectedChoices: number;
    shareClicks: number;
    referralVisits: number;
    referralGameCompletions: number;
    jammieOutboundClicks: number;
    /** Confirmed external visits or waitlist signups are never inferred from an outbound click. */
    confirmedWaitlistVisitsOrSignups: null;
  };
}

export interface AnalyticsAdapter {
  readonly scope: 'browser_local_only' | 'configured_endpoint';
  record(event: AnalyticsEvent): void;
  list(): AnalyticsEvent[];
  clear(): void;
}

const EVENTS_STORAGE_KEY = 'sss_local_demo_analytics_events_v1';
const SESSION_STORAGE_KEY = 'sss_anon_session_id_v1';
const MAX_LOCAL_EVENTS = 200;

function generateAnonymousId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
  }
  const randomPart = Math.random().toString(36).slice(2, 10);
  const timePart = Date.now().toString(36).slice(-4);
  return `${prefix}_${randomPart}${timePart}`;
}

export class MemoryAnalyticsAdapter implements AnalyticsAdapter {
  public readonly scope = 'browser_local_only' as const;
  private events: AnalyticsEvent[] = [];

  record(event: AnalyticsEvent): void {
    this.events.push(event);
    if (this.events.length > MAX_LOCAL_EVENTS) {
      this.events = this.events.slice(-MAX_LOCAL_EVENTS);
    }
  }

  list(): AnalyticsEvent[] {
    return [...this.events];
  }

  clear(): void {
    this.events = [];
  }
}

export class BrowserLocalAnalyticsAdapter implements AnalyticsAdapter {
  public readonly scope = 'browser_local_only' as const;

  record(event: AnalyticsEvent): void {
    if (typeof window === 'undefined') return;
    const current = this.list();
    current.push(event);
    const trimmed = current.slice(-MAX_LOCAL_EVENTS);
    try {
      window.localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore storage quota or privacy-mode restrictions
    }
  }

  list(): AnalyticsEvent[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(EVENTS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as AnalyticsEvent[]) : [];
    } catch {
      return [];
    }
  }

  clear(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(EVENTS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}

export class AnalyticsService {
  private adapter: AnalyticsAdapter;
  private sessionId: string | null = null;

  constructor(adapter?: AnalyticsAdapter) {
    this.adapter =
      adapter ??
      (typeof window !== 'undefined'
        ? new BrowserLocalAnalyticsAdapter()
        : new MemoryAnalyticsAdapter());
  }

  public getSessionId(): string {
    if (this.sessionId) {
      return this.sessionId;
    }
    if (typeof window !== 'undefined') {
      try {
        const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (existing && /^[a-z0-9_]+$/i.test(existing)) {
          this.sessionId = existing;
          return existing;
        }
        const created = generateAnonymousId('anon');
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
        this.sessionId = created;
        return created;
      } catch {
        // Fallback to in-memory anonymous ID if sessionStorage is unavailable
      }
    }
    this.sessionId = generateAnonymousId('anon');
    return this.sessionId;
  }

  private emit(
    name: AnalyticsEventName,
    properties: Record<string, string | number | boolean | null> = {}
  ): AnalyticsEvent {
    const event: AnalyticsEvent = {
      id: generateAnonymousId('evt'),
      name,
      timestamp: new Date().toISOString(),
      sessionId: this.getSessionId(),
      properties,
    };
    this.adapter.record(event);
    return event;
  }

  public trackPageView(path: string, hasReferral: boolean): AnalyticsEvent {
    return this.emit('page_view', {
      path,
      hasReferral,
    });
  }

  public trackGameStart(fromReferral: boolean): AnalyticsEvent {
    return this.emit('game_start', {
      fromReferral,
    });
  }

  public trackChoiceSelected(
    roundNumber: number,
    postId: string,
    cue: HookTrait
  ): AnalyticsEvent {
    return this.emit('choice_selected', {
      roundNumber,
      postId,
      cue,
    });
  }

  public trackGameCompleted(
    resultId: ResultId,
    choices: readonly HookTrait[]
  ): AnalyticsEvent {
    return this.emit('game_completed', {
      resultId,
      choices: choices.join(','),
    });
  }

  public trackShareClick(
    method: ShareMethod,
    resultId: ResultId,
    supported: boolean
  ): AnalyticsEvent {
    return this.emit('share_click', {
      method,
      resultId,
      supported,
    });
  }

  public trackReferralVisit(
    referredResultId: ResultId,
    referralCode: string | null
  ): AnalyticsEvent {
    return this.emit('referral_visit', {
      referredResultId,
      referralCode: referralCode ?? 'direct_link',
    });
  }

  public trackReferralGameCompleted(
    referredResultId: ResultId,
    referralCode: string | null,
    playerResultId: ResultId
  ): AnalyticsEvent {
    return this.emit('referral_game_completed', {
      referredResultId,
      referralCode: referralCode ?? 'direct_link',
      playerResultId,
    });
  }

  public trackJammieOutboundClick(waitlistUrl: string | null): AnalyticsEvent {
    let destinationHost: string | null = null;
    if (waitlistUrl) {
      try {
        destinationHost = new URL(waitlistUrl).host;
      } catch {
        destinationHost = null;
      }
    }
    return this.emit('jammie_outbound_click', {
      waitlistConfigured: Boolean(waitlistUrl),
      destinationHost,
      // Outbound clicks only prove a button click occurred, never an external visit or signup.
      conversionStatus: 'outbound_click_only',
    });
  }

  public getSnapshot(): AnalyticsSnapshot {
    const events = this.adapter.list();
    const count = (name: AnalyticsEventName) =>
      events.filter((event) => event.name === name).length;

    return {
      storageScope: this.adapter.scope,
      isSharedAnalytics: false,
      isDemoLocalStorage: true,
      sessionId: this.getSessionId(),
      events,
      summary: {
        pageViews: count('page_view'),
        gameStarts: count('game_start'),
        completedGames: count('game_completed'),
        selectedChoices: count('choice_selected'),
        shareClicks: count('share_click'),
        referralVisits: count('referral_visit'),
        referralGameCompletions: count('referral_game_completed'),
        jammieOutboundClicks: count('jammie_outbound_click'),
        confirmedWaitlistVisitsOrSignups: null,
      },
    };
  }
}

export const analyticsService = new AnalyticsService();
