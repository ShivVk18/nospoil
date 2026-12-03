import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  extractPostText,
  findPostElements,
  hashTextSignature,
  OVERLAY_ATTR,
  PostRegistry,
} from '../postProcessor';
import { FeedObserver } from '../observer';

function createTweetElement(mainText: string, quotedText?: string): HTMLElement {
  const article = document.createElement('article');
  article.setAttribute('data-testid', 'tweet');

  const textDiv = document.createElement('div');
  textDiv.setAttribute('data-testid', 'tweetText');
  textDiv.textContent = mainText;
  article.appendChild(textDiv);

  if (quotedText) {
    const quoteBox = document.createElement('div');
    quoteBox.setAttribute('role', 'link');
    const quoteTextDiv = document.createElement('div');
    quoteTextDiv.setAttribute('data-testid', 'tweetText');
    quoteTextDiv.textContent = quotedText;
    quoteBox.appendChild(quoteTextDiv);
    article.appendChild(quoteBox);
  }

  return article;
}

describe('postProcessor', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('finds all tweet articles in the DOM', () => {
    const t1 = createTweetElement('First tweet');
    const t2 = createTweetElement('Second tweet');
    document.body.append(t1, t2);

    const found = findPostElements(document);
    expect(found).toHaveLength(2);
    expect(found[0]).toBe(t1);
    expect(found[1]).toBe(t2);
  });

  it('extracts main tweet text and quoted tweet text', () => {
    const tweet = createTweetElement(
      'Cannot believe that ending!',
      'Doctor Doom reveals his true identity in Avengers: Doomsday'
    );
    const extracted = extractPostText(tweet);
    expect(extracted).toContain('Cannot believe that ending!');
    expect(extracted).toContain('Doctor Doom reveals his true identity');
  });

  it('ignores text inside SpoilerShield overlay UI', () => {
    const tweet = createTweetElement('Normal post about coffee');
    const overlay = document.createElement('div');
    overlay.setAttribute(OVERLAY_ATTR, 'true');
    const fakeTweetText = document.createElement('div');
    fakeTweetText.setAttribute('data-testid', 'tweetText');
    fakeTweetText.textContent = 'Potential spoiler detected. Avengers: Doomsday';
    overlay.appendChild(fakeTweetText);
    tweet.appendChild(overlay);

    expect(extractPostText(tweet)).toBe('Normal post about coffee');
  });

  it('tracks processed signatures and revealed state in PostRegistry', () => {
    const tweet = createTweetElement('Hello world');
    const registry = new PostRegistry();
    const sig = hashTextSignature('Hello world');

    expect(registry.isSameSignature(tweet, sig)).toBe(false);
    registry.set(tweet, { textSignature: sig, revealed: false, protected: true });
    expect(registry.isSameSignature(tweet, sig)).toBe(true);

    registry.markRevealed(tweet);
    expect(registry.get(tweet)?.revealed).toBe(true);
    expect(registry.get(tweet)?.protected).toBe(false);
  });
});

describe('FeedObserver', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('detects dynamically inserted tweets and ignores SpoilerShield overlay mutations', async () => {
    const onPostsFound = vi.fn();
    const observer = new FeedObserver(onPostsFound);
    observer.start(document.body);

    const tweet = createTweetElement('Dynamic tweet from infinite scroll');
    document.body.appendChild(tweet);

    await new Promise((r) => setTimeout(r, 30));
    expect(onPostsFound).toHaveBeenCalledTimes(1);
    expect(onPostsFound).toHaveBeenCalledWith([tweet]);

    // Inserting SpoilerShield overlay inside the tweet must NOT re-trigger
    onPostsFound.mockClear();
    const overlay = document.createElement('div');
    overlay.setAttribute(OVERLAY_ATTR, 'true');
    overlay.textContent = 'Spoiler warning';
    tweet.appendChild(overlay);

    await new Promise((r) => setTimeout(r, 30));
    expect(onPostsFound).not.toHaveBeenCalled();

    observer.stop();
  });
});
