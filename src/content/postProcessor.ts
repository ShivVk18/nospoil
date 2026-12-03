export const POST_SELECTOR = 'article[data-testid="tweet"]';
export const TWEET_TEXT_SELECTOR = '[data-testid="tweetText"]';
export const CARD_WRAPPER_SELECTOR = '[data-testid="card.wrapper"]';
export const OVERLAY_ATTR = 'data-spoilershield-ui';

export interface ProcessedPostRecord {
  textSignature: string;
  revealed: boolean;
  protected: boolean;
}

/**
 * Fast non-cryptographic string hash for comparing extracted tweet text
 * without storing actual tweet content.
 */
export function hashTextSignature(text: string): string {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${text.length}:${(hash >>> 0).toString(36)}`;
}

/**
 * Finds all Twitter/X post elements within a root node, including the root
 * itself if it matches `article[data-testid="tweet"]`.
 */
export function findPostElements(root: ParentNode | Element = document): HTMLElement[] {
  const results: HTMLElement[] = [];
  const seen = new Set<HTMLElement>();

  if (root instanceof HTMLElement && root.matches(POST_SELECTOR)) {
    seen.add(root);
    results.push(root);
  }

  if ('querySelectorAll' in root) {
    const matches = root.querySelectorAll<HTMLElement>(POST_SELECTOR);
    for (const el of matches) {
      if (!seen.has(el)) {
        seen.add(el);
        results.push(el);
      }
    }
  }

  return results;
}

/**
 * Extracts visible text from a Twitter/X post, including main tweet text,
 * quoted tweet text, and link card text, while ignoring SpoilerShield's own UI.
 */
export function extractPostText(postEl: HTMLElement): string {
  const segments: string[] = [];

  const textNodes = postEl.querySelectorAll<HTMLElement>(TWEET_TEXT_SELECTOR);
  for (const node of textNodes) {
    if (node.closest(`[${OVERLAY_ATTR}="true"]`)) continue;
    const content = (node.innerText ?? node.textContent ?? '').trim();
    if (content) {
      segments.push(content);
    }
  }

  const cardNodes = postEl.querySelectorAll<HTMLElement>(CARD_WRAPPER_SELECTOR);
  for (const card of cardNodes) {
    if (card.closest(`[${OVERLAY_ATTR}="true"]`)) continue;
    const content = (card.innerText ?? card.textContent ?? '').trim();
    if (content) {
      segments.push(content);
    }
  }

  return segments.join('\n').trim();
}

/**
 * Tracks processed post elements in a WeakMap keyed by DOM element so
 * virtualized list recycling and duplicate scans are handled cleanly.
 */
export class PostRegistry {
  private records = new WeakMap<HTMLElement, ProcessedPostRecord>();

  get(postEl: HTMLElement): ProcessedPostRecord | undefined {
    return this.records.get(postEl);
  }

  set(postEl: HTMLElement, record: ProcessedPostRecord): void {
    this.records.set(postEl, record);
  }

  markRevealed(postEl: HTMLElement): void {
    const existing = this.records.get(postEl);
    if (existing) {
      this.records.set(postEl, {
        ...existing,
        revealed: true,
        protected: false,
      });
    }
  }

  clear(postEl: HTMLElement): void {
    this.records.delete(postEl);
  }

  /**
   * Returns true if this element has already been processed with the exact
   * same text signature.
   */
  isSameSignature(postEl: HTMLElement, signature: string): boolean {
    const existing = this.records.get(postEl);
    return Boolean(existing && existing.textSignature === signature);
  }
}
