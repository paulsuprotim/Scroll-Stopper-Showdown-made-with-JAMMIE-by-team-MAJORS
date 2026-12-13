import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AnalyticsService,
  MemoryAnalyticsAdapter,
} from './analyticsService';

test('tracks all 8 required anonymous events behind service abstraction', () => {
  const adapter = new MemoryAnalyticsAdapter();
  const service = new AnalyticsService(adapter);

  const sessionId = service.getSessionId();
  assert.match(sessionId, /^anon_[a-z0-9]+$/i);

  service.trackPageView('/', true);
  service.trackReferralVisit('curiosity-catcher', 'anon_friend123');
  service.trackGameStart(true);
  service.trackChoiceSelected(1, 'kettlo-curiosity', 'curiosity');
  service.trackChoiceSelected(2, 'morrow-story', 'story');
  service.trackChoiceSelected(3, 'pebble-proof', 'proof');
  service.trackGameCompleted('pattern-mixer', ['curiosity', 'story', 'proof']);
  service.trackReferralGameCompleted(
    'curiosity-catcher',
    'anon_friend123',
    'pattern-mixer'
  );
  service.trackShareClick('copy_link', 'pattern-mixer', true);
  service.trackJammieOutboundClick('https://jammie.ai/waitlist');

  const snapshot = service.getSnapshot();
  assert.equal(snapshot.storageScope, 'browser_local_only');
  assert.equal(snapshot.isSharedAnalytics, false);
  assert.equal(snapshot.isDemoLocalStorage, true);
  assert.equal(snapshot.summary.pageViews, 1);
  assert.equal(snapshot.summary.referralVisits, 1);
  assert.equal(snapshot.summary.gameStarts, 1);
  assert.equal(snapshot.summary.selectedChoices, 3);
  assert.equal(snapshot.summary.completedGames, 1);
  assert.equal(snapshot.summary.referralGameCompletions, 1);
  assert.equal(snapshot.summary.shareClicks, 1);
  assert.equal(snapshot.summary.jammieOutboundClicks, 1);
  assert.equal(snapshot.summary.confirmedWaitlistVisitsOrSignups, null);
});

test('outbound click distinguishes click attempt from confirmed visit or signup', () => {
  const service = new AnalyticsService(new MemoryAnalyticsAdapter());
  const unconfiguredEvent = service.trackJammieOutboundClick(null);
  assert.equal(unconfiguredEvent.properties.waitlistConfigured, false);
  assert.equal(unconfiguredEvent.properties.destinationHost, null);
  assert.equal(
    unconfiguredEvent.properties.conversionStatus,
    'outbound_click_only'
  );

  const configuredEvent = service.trackJammieOutboundClick(
    'https://example.com/waitlist'
  );
  assert.equal(configuredEvent.properties.waitlistConfigured, true);
  assert.equal(configuredEvent.properties.destinationHost, 'example.com');
  assert.equal(
    configuredEvent.properties.conversionStatus,
    'outbound_click_only'
  );
});
