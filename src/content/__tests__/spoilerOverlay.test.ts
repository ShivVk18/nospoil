import { describe, it, expect, vi, beforeEach } from 'vitest';
import { applyProtection, removeProtection } from '../spoilerOverlay';
import type { DetectionResult, SpoilerProfile } from '../../shared/types';

const mockProfile: SpoilerProfile = {
  id: 'avengers-doomsday',
  name: 'Avengers: Doomsday',
  enabled: true,
  titles: ['Avengers: Doomsday'],
  characters: ['Doctor Doom'],
  keywords: [],
  phrases: [],
  createdAt: 1,
  updatedAt: 1,
};

const mockDetection: DetectionResult = {
  isSpoiler: true,
  category: 'MAJOR SPOILER',
  confidence: 88,
  matchedProfile: mockProfile,
  matchedProfiles: [mockProfile],
  matchedKeywords: ['Avengers: Doomsday'],
  reason: 'Major plot revelation ("ending") involving Avengers: Doomsday',
};

function createTweet(): HTMLElement {
  const article = document.createElement('article');
  article.setAttribute('data-testid', 'tweet');
  const text = document.createElement('div');
  text.setAttribute('data-testid', 'tweetText');
  text.textContent = 'Avengers: Doomsday ending leaked!';
  article.appendChild(text);
  document.body.appendChild(article);
  return article;
}

describe('spoilerOverlay', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('applies blur mode and reveals on button click without propagating', () => {
    const tweet = createTweet();
    const onReveal = vi.fn();
    const parentClick = vi.fn();
    tweet.addEventListener('click', parentClick);

    applyProtection(tweet, 'blur', mockDetection, onReveal);

    expect(tweet.classList.contains('spoilershield-mode-blur')).toBe(true);
    expect(tweet.textContent).toContain('MAJOR SPOILER');
    expect(tweet.textContent).toContain('Avengers: Doomsday');

    const btn = tweet.querySelector<HTMLButtonElement>('.spoilershield-btn');
    expect(btn).not.toBeNull();
    btn!.click();

    expect(onReveal).toHaveBeenCalledWith(tweet);
    expect(parentClick).not.toHaveBeenCalled();
    expect(tweet.classList.contains('spoilershield-mode-blur')).toBe(false);
    expect(tweet.querySelector('[data-spoilershield-ui="true"]')).toBeNull();
  });

  it('applies hide mode and warning-only mode cleanly', () => {
    const tweet = createTweet();
    applyProtection(tweet, 'hide', mockDetection, vi.fn());
    expect(tweet.classList.contains('spoilershield-mode-hide')).toBe(true);

    applyProtection(tweet, 'warning', mockDetection, vi.fn());
    expect(tweet.classList.contains('spoilershield-mode-hide')).toBe(false);
    expect(tweet.classList.contains('spoilershield-mode-warning')).toBe(true);
    expect(tweet.querySelector('.spoilershield-warning-banner')).not.toBeNull();

    removeProtection(tweet);
    expect(tweet.classList.contains('spoilershield-mode-warning')).toBe(false);
    expect(tweet.querySelector('[data-spoilershield-ui="true"]')).toBeNull();
  });
});
