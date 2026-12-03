import { describe, it, expect } from 'vitest';
import type { SpoilerProfile } from '../../../shared/types';
import { detectSpoilers } from '../engine';

const avengersProfile: SpoilerProfile = {
  id: 'avengers-doomsday',
  name: 'Avengers: Doomsday',
  enabled: true,
  titles: ['Avengers: Doomsday', 'Doomsday'],
  characters: ['Doctor Doom', 'Victor Von Doom', 'Reed Richards'],
  keywords: ['Battleworld', 'Incursion'],
  phrases: ['post credit scene', 'dies in doomsday'],
  createdAt: 1,
  updatedAt: 1,
};

const onePieceProfile: SpoilerProfile = {
  id: 'one-piece',
  name: 'One Piece',
  enabled: true,
  titles: ['One Piece'],
  characters: ['Luffy', 'Ace', 'Imu'],
  keywords: ['Gear 5', 'Void Century'],
  phrases: ['chapter 1150 leak'],
  createdAt: 1,
  updatedAt: 1,
};

describe('detectSpoilers', () => {
  it('matches case-insensitively with punctuation normalization', () => {
    const res = detectSpoilers(
      'JUST SAW AVENGERS - DOOMSDAY!! Cannot believe what happened.',
      [avengersProfile],
      'low'
    );
    expect(res.isSpoiler).toBe(true);
    expect(res.matchedProfile?.id).toBe('avengers-doomsday');
    expect(res.matchedKeywords).toContain('Avengers: Doomsday');
  });

  it('prevents word-boundary false positives (e.g. Ace vs place/surface)', () => {
    const res = detectSpoilers(
      'This coffee place has a great surface for working.',
      [onePieceProfile],
      'aggressive'
    );
    expect(res.isSpoiler).toBe(false);
    expect(res.matchedKeywords).toHaveLength(0);
  });

  it('distinguishes Low, Medium, and Aggressive sensitivity levels', () => {
    // Single-word title "Doomsday" without context words
    const plainMention = 'Doomsday is trending today on X.';
    expect(detectSpoilers(plainMention, [avengersProfile], 'low').isSpoiler).toBe(false);
    expect(detectSpoilers(plainMention, [avengersProfile], 'medium').isSpoiler).toBe(false);
    expect(detectSpoilers(plainMention, [avengersProfile], 'aggressive').isSpoiler).toBe(true);

    // Single-word title "Doomsday" WITH spoiler context word "leaked"
    const contextualMention = 'The Doomsday ending just leaked online!';
    expect(detectSpoilers(contextualMention, [avengersProfile], 'low').isSpoiler).toBe(false);
    expect(detectSpoilers(contextualMention, [avengersProfile], 'medium').isSpoiler).toBe(true);
  });

  it('matches hashtags on medium and aggressive sensitivity', () => {
    const res = detectSpoilers(
      'OMG #AvengersDoomsday was insane',
      [avengersProfile],
      'medium'
    );
    expect(res.isSpoiler).toBe(true);
    expect(res.matchedKeywords).toContain('Avengers: Doomsday');
  });

  it('matches combination of related sub-tokens on aggressive sensitivity', () => {
    const res = detectSpoilers(
      'Wait, Victor and Reed are fighting in that movie?',
      [avengersProfile],
      'aggressive'
    );
    expect(res.isSpoiler).toBe(true);
    expect(res.reason).toContain('Matched related keyword combination');
  });

  it('ignores disabled profiles and supports multiple active profiles', () => {
    const disabledOnePiece: SpoilerProfile = { ...onePieceProfile, enabled: false };
    const text = 'Luffy meets Doctor Doom in Battleworld!';

    const onlyAvengers = detectSpoilers(text, [avengersProfile, disabledOnePiece], 'medium');
    expect(onlyAvengers.isSpoiler).toBe(true);
    expect(onlyAvengers.matchedProfiles).toHaveLength(1);
    expect(onlyAvengers.matchedProfile?.id).toBe('avengers-doomsday');

    const both = detectSpoilers(text, [avengersProfile, onePieceProfile], 'aggressive');
    expect(both.matchedProfiles).toHaveLength(2);
  });
});
