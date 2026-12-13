import { GAME_ROUNDS, RESULT_PROFILES } from './data';
import type { HookTrait, ResultId, ResultProfile } from './types';

export interface ParsedShareState {
  resultId: ResultId;
  choices: HookTrait[];
  referralCode: string | null;
}

const VALID_TRAITS: readonly HookTrait[] = ['curiosity', 'story', 'proof'];

const TRAIT_SHORT_CODE: Record<HookTrait, string> = {
  curiosity: 'c',
  story: 's',
  proof: 'p',
};

const SHORT_CODE_TRAIT: Record<string, HookTrait> = {
  c: 'curiosity',
  s: 'story',
  p: 'proof',
};

export function scoreChoices(choices: readonly HookTrait[]): ResultId {
  if (choices.length !== 3) {
    throw new Error(`Expected exactly 3 choices, received ${choices.length}`);
  }

  const counts: Record<HookTrait, number> = {
    curiosity: 0,
    story: 0,
    proof: 0,
  };

  for (const trait of choices) {
    counts[trait] += 1;
  }

  if (counts.curiosity === 1 && counts.story === 1 && counts.proof === 1) {
    return 'pattern-mixer';
  }

  // Deterministic tie rule: curiosity > story > proof
  if (counts.curiosity >= counts.story && counts.curiosity >= counts.proof) {
    return 'curiosity-catcher';
  }
  if (counts.story >= counts.curiosity && counts.story >= counts.proof) {
    return 'story-spotter';
  }
  return 'proof-hunter';
}

export function getResultProfile(resultId: ResultId): ResultProfile {
  return RESULT_PROFILES[resultId];
}

export function isValidResultId(value: string | null): value is ResultId {
  return value !== null && Object.prototype.hasOwnProperty.call(RESULT_PROFILES, value);
}

export function sanitizeReferralCode(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim();
  if (/^[a-z0-9_-]{3,32}$/i.test(cleaned)) {
    return cleaned;
  }
  return null;
}

export function buildShareUrl(
  originAndPath: string,
  resultId: ResultId,
  choices: readonly HookTrait[],
  referralCode?: string | null
): string {
  const url = new URL(originAndPath);
  url.search = '';
  url.searchParams.set('r', resultId);
  if (choices.length === 3) {
    url.searchParams.set(
      'c',
      choices.map((trait) => TRAIT_SHORT_CODE[trait]).join(',')
    );
  }
  const safeRef = sanitizeReferralCode(referralCode ?? null);
  if (safeRef) {
    url.searchParams.set('ref', safeRef);
  }
  return url.toString();
}

export function parseShareParams(search: string): ParsedShareState | null {
  const params = new URLSearchParams(search);
  const rawResult = params.get('r');
  if (!isValidResultId(rawResult)) {
    return null;
  }

  const rawChoices = params.get('c');
  let choices: HookTrait[] = [];
  if (rawChoices) {
    const parsed = rawChoices
      .split(',')
      .map((code) => SHORT_CODE_TRAIT[code.trim()])
      .filter((trait): trait is HookTrait => VALID_TRAITS.includes(trait));

    if (parsed.length === 3 && scoreChoices(parsed) === rawResult) {
      choices = parsed;
    }
  }

  return {
    resultId: rawResult,
    choices,
    referralCode: sanitizeReferralCode(params.get('ref')),
  };
}

export function getConfiguredWaitlistUrl(rawOverride?: string): string | null {
  const candidate =
    typeof rawOverride === 'string'
      ? rawOverride
      : typeof __JAMMIE_WAITLIST_URL__ !== 'undefined'
        ? __JAMMIE_WAITLIST_URL__
        : '';

  const trimmed = candidate.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function getRoundCount(): number {
  return GAME_ROUNDS.length;
}
