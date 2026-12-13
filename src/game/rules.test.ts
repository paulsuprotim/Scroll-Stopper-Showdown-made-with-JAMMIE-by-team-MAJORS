import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_ROUNDS, RESULT_PROFILES } from './data';
import {
  buildShareUrl,
  getConfiguredWaitlistUrl,
  parseShareParams,
  scoreChoices,
} from './rules';
import type { HookTrait } from './types';

test('GAME_ROUNDS preserves 3-round, 2-option, same-product structure', () => {
  assert.equal(GAME_ROUNDS.length, 3);
  for (const round of GAME_ROUNDS) {
    assert.equal(round.posts.length, 2);
    assert.notEqual(
      round.posts[0].trait,
      round.posts[1].trait,
      `Round ${round.roundNumber} must compare two distinct traits`
    );
    assert.ok(round.productName.length > 0);
  }
});

test('all 8 round-choice paths map cleanly to the 4 expected results', () => {
  const allPaths: HookTrait[][] = [];
  for (const p1 of GAME_ROUNDS[0].posts) {
    for (const p2 of GAME_ROUNDS[1].posts) {
      for (const p3 of GAME_ROUNDS[2].posts) {
        allPaths.push([p1.trait, p2.trait, p3.trait]);
      }
    }
  }

  assert.equal(allPaths.length, 8);
  const distribution: Record<string, number> = {};
  for (const path of allPaths) {
    const result = scoreChoices(path);
    assert.ok(RESULT_PROFILES[result]);
    distribution[result] = (distribution[result] ?? 0) + 1;
  }

  assert.deepEqual(distribution, {
    'curiosity-catcher': 2,
    'story-spotter': 2,
    'proof-hunter': 2,
    'pattern-mixer': 2,
  });
});

test('Pattern Mixer is returned whenever player selects one of each trait', () => {
  assert.equal(scoreChoices(['curiosity', 'story', 'proof']), 'pattern-mixer');
  assert.equal(scoreChoices(['story', 'proof', 'curiosity']), 'pattern-mixer');
});

test('share URL encodes and parses result + choices + referral code cleanly', () => {
  const url = buildShareUrl(
    'https://example.com/play?autostart=1',
    'pattern-mixer',
    ['curiosity', 'story', 'proof'],
    'anon_123abc'
  );
  assert.equal(
    url,
    'https://example.com/play?r=pattern-mixer&c=c%2Cs%2Cp&ref=anon_123abc'
  );

  const parsed = parseShareParams(new URL(url).search);
  assert.deepEqual(parsed, {
    resultId: 'pattern-mixer',
    choices: ['curiosity', 'story', 'proof'],
    referralCode: 'anon_123abc',
  });
});

test('parseShareParams ignores invalid results, unsafe ref codes, and mismatched choice triplets', () => {
  assert.equal(parseShareParams('?r=unknown'), null);
  assert.deepEqual(parseShareParams('?r=proof-hunter&c=c,s,p&ref=bad ref!'), {
    resultId: 'proof-hunter',
    choices: [],
    referralCode: null,
  });
});

test('getConfiguredWaitlistUrl returns valid http/https URL or null without inventing one', () => {
  assert.equal(getConfiguredWaitlistUrl(''), null);
  assert.equal(getConfiguredWaitlistUrl('   '), null);
  assert.equal(getConfiguredWaitlistUrl('not-a-url'), null);
  assert.equal(
    getConfiguredWaitlistUrl('https://jammie.ai/waitlist'),
    'https://jammie.ai/waitlist'
  );
});
