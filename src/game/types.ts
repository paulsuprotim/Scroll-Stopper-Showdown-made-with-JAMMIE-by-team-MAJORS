export type HookTrait = 'curiosity' | 'story' | 'proof';

export type ResultId =
  | 'curiosity-catcher'
  | 'story-spotter'
  | 'proof-hunter'
  | 'pattern-mixer';

export type ArtworkId =
  | 'kettlo-ice'
  | 'kettlo-tote'
  | 'morrow-platform'
  | 'morrow-cadence'
  | 'pebble-jars'
  | 'pebble-drip';

export interface AdPost {
  id: string;
  trait: HookTrait;
  handle: string;
  formatLabel: string;
  headline: string;
  body: string;
  ctaLabel: string;
  artwork: ArtworkId;
  cardTint: string;
}

export interface GameRound {
  roundNumber: 1 | 2 | 3;
  productName: string;
  productLine: string;
  posts: [AdPost, AdPost];
}

export interface ResultProfile {
  id: ResultId;
  title: string;
  shortDescription: string;
  reflectionNote: string;
  mascotAsset: string;
  accentHex: string;
}

export type GamePhase = 'title' | 'playing' | 'result';
