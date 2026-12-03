import { describe, it, expect } from 'vitest';
import type { SpoilerProfile } from '../../../shared/types';
import { detectSpoilers } from '../engine';

/**
 * Title-only profile: zero manual keywords entered!
 * All characters, aliases, franchise terms, and plot terms are discovered automatically.
 */
const titleOnlyAvengers: SpoilerProfile = {
  id: 'avengers-doomsday',
  name: 'Avengers: Doomsday',
  enabled: true,
  titles: [],
  characters: [],
  keywords: [],
  phrases: [],
  createdAt: 1,
  updatedAt: 1,
};

const customShowProfile: SpoilerProfile = {
  id: 'dune-messiah',
  name: 'Dune: Messiah',
  enabled: true,
  titles: [],
  characters: [],
  keywords: [],
  phrases: [],
  createdAt: 1,
  updatedAt: 1,
};

describe('Intelligent Hybrid Spoiler Detection Engine', () => {
  it('marks pure mentions, trailers, and hype as SAFE (no false positives)', () => {
    const safePosts = [
      'The new Avengers: Doomsday trailer drops tomorrow! So hyped!',
      'Robert Downey Jr as Doctor Doom in Avengers: Doomsday looks incredible.',
      'Just bought my tickets for Avengers: Doomsday this Friday, no spoilers please!',
      'New official poster for #AvengersDoomsday featuring Reed Richards.',
    ];

    for (const post of safePosts) {
      const res = detectSpoilers(post, [titleOnlyAvengers], 'medium');
      expect(res.isSpoiler).toBe(false);
      expect(res.category).toBe('SAFE');
    }
  });

  it('classifies ambiguous story reactions as POTENTIAL SPOILER', () => {
    const res = detectSpoilers(
      'Just walked out of Avengers: Doomsday and that third act left me shocked.',
      [titleOnlyAvengers],
      'medium'
    );
    expect(res.isSpoiler).toBe(true);
    expect(res.category).toBe('POTENTIAL SPOILER');
    expect(res.matchedProfile?.id).toBe('avengers-doomsday');
  });

  it('automatically discovers characters and classifies plot revelations as MAJOR SPOILER', () => {
    const res = detectSpoilers(
      'Cannot believe Doctor Doom kills Reed Richards in the final scene!',
      [titleOnlyAvengers],
      'medium'
    );
    expect(res.isSpoiler).toBe(true);
    expect(res.category).toBe('MAJOR SPOILER');
    expect(res.confidence).toBeGreaterThanOrEqual(75);
    expect(res.matchedKeywords).toContain('Doctor Doom');
  });

  it('classifies unreleased footage and script leaks as LEAK', () => {
    const res = detectSpoilers(
      'LEAKED Avengers: Doomsday set footage and full plot leak thread:',
      [titleOnlyAvengers],
      'low'
    );
    expect(res.isSpoiler).toBe(true);
    expect(res.category).toBe('LEAK');
    expect(res.confidence).toBeGreaterThanOrEqual(80);
  });

  it('handles arbitrary custom titles without knowledge-base entries', () => {
    const safe = detectSpoilers(
      'Dune: Messiah release date announced for December!',
      [customShowProfile],
      'medium'
    );
    expect(safe.category).toBe('SAFE');
    expect(safe.isSpoiler).toBe(false);

    const spoiler = detectSpoilers(
      'Dune: Messiah ending explained: Paul sacrifices himself in the climax.',
      [customShowProfile],
      'medium'
    );
    expect(spoiler.isSpoiler).toBe(true);
    expect(spoiler.category).toBe('MAJOR SPOILER');
  });

  it('prevents word-boundary false positives on unrelated posts', () => {
    const res = detectSpoilers(
      'This coffee place has a great surface for working.',
      [titleOnlyAvengers],
      'aggressive'
    );
    expect(res.isSpoiler).toBe(false);
    expect(res.category).toBe('SAFE');
  });
});
