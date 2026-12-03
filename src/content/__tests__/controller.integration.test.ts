import { describe, it, expect, beforeEach } from 'vitest';
import { detectSpoilers } from '../../core/detector';
import { createDefaultProfiles } from '../../core/profiles';
import {
  PostRegistry,
  extractPostText,
  hashTextSignature,
} from '../postProcessor';
import { applyProtection, removeProtection } from '../spoilerOverlay';

function makeTweet(text: string): HTMLElement {
  const article = document.createElement('article');
  article.setAttribute('data-testid', 'tweet');
  const body = document.createElement('div');
  body.setAttribute('data-testid', 'tweetText');
  body.textContent = text;
  article.appendChild(body);
  document.body.appendChild(article);
  return article;
}

describe('SpoilerShield end-to-end DOM & detection edge cases', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('protects Avengers: Doomsday spoilers, respects Reveal Anyway, and handles DOM recycling', () => {
    const profiles = createDefaultProfiles();
    const registry = new PostRegistry();

    const tweet = makeTweet(
      'Major Avengers: Doomsday plot twist: Doctor Doom appears in the post credit scene!'
    );
    const text1 = extractPostText(tweet);
    const sig1 = hashTextSignature(text1);
    const det1 = detectSpoilers(text1, profiles, 'medium');

    expect(det1.isSpoiler).toBe(true);
    expect(det1.matchedProfile?.name).toBe('Avengers: Doomsday');

    applyProtection(tweet, 'blur', det1, (el) => registry.markRevealed(el));
    registry.set(tweet, { textSignature: sig1, revealed: false, protected: true });

    expect(tweet.classList.contains('spoilershield-mode-blur')).toBe(true);

    // User clicks Reveal Anyway
    tweet.querySelector<HTMLButtonElement>('.spoilershield-btn')!.click();
    expect(registry.get(tweet)?.revealed).toBe(true);
    expect(tweet.classList.contains('spoilershield-mode-blur')).toBe(false);

    // Same signature remains revealed
    expect(registry.isSameSignature(tweet, sig1)).toBe(true);

    // Simulate Twitter/X virtualizer recycling the same DOM element for a new spoiler tweet
    tweet.querySelector('[data-testid="tweetText"]')!.textContent =
      'New leaked Avengers: Doomsday ending details!';
    const text2 = extractPostText(tweet);
    const sig2 = hashTextSignature(text2);
    expect(registry.isSameSignature(tweet, sig2)).toBe(false);

    const det2 = detectSpoilers(text2, profiles, 'medium');
    expect(det2.isSpoiler).toBe(true);
    applyProtection(tweet, 'hide', det2, (el) => registry.markRevealed(el));
    expect(tweet.classList.contains('spoilershield-mode-hide')).toBe(true);

    // Disabling protection restores original visibility
    removeProtection(tweet);
    expect(tweet.classList.contains('spoilershield-mode-hide')).toBe(false);
    expect(tweet.querySelector('[data-spoilershield-ui="true"]')).toBeNull();
  });
});
