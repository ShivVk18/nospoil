import { OVERLAY_ATTR, POST_SELECTOR, findPostElements } from './postProcessor';

export type PostBatchHandler = (posts: HTMLElement[]) => void;

/**
 * Observes dynamic DOM insertions on Twitter/X (infinite scroll, replies,
 * navigation transitions) and batches newly discovered post elements.
 *
 * Mutations originating from SpoilerShield's own overlay elements are ignored
 * to prevent infinite MutationObserver feedback loops.
 */
export class FeedObserver {
  private observer: MutationObserver | null = null;
  private pendingRoots = new Set<HTMLElement>();
  private rafId: number | null = null;
  private readonly onPostsFound: PostBatchHandler;

  constructor(onPostsFound: PostBatchHandler) {
    this.onPostsFound = onPostsFound;
  }

  start(target: Node = document.body): void {
    if (this.observer) return;

    this.observer = new MutationObserver((mutations) => {
      let hasRelevantNodes = false;

      for (const mutation of mutations) {
        if (mutation.type !== 'childList' || mutation.addedNodes.length === 0) {
          continue;
        }

        if (
          mutation.target instanceof HTMLElement &&
          mutation.target.closest(`[${OVERLAY_ATTR}="true"]`)
        ) {
          continue;
        }

        for (const node of mutation.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.getAttribute(OVERLAY_ATTR) === 'true' || node.closest(`[${OVERLAY_ATTR}="true"]`)) {
            continue;
          }

          if (node.matches(POST_SELECTOR) || node.querySelector(POST_SELECTOR)) {
            this.pendingRoots.add(node);
            hasRelevantNodes = true;
          } else {
            // Handle cases where tweetText is hydrated inside an existing article
            const parentArticle = node.closest<HTMLElement>(POST_SELECTOR);
            if (parentArticle) {
              this.pendingRoots.add(parentArticle);
              hasRelevantNodes = true;
            }
          }
        }
      }

      if (hasRelevantNodes) {
        this.scheduleFlush();
      }
    });

    this.observer.observe(target, {
      childList: true,
      subtree: true,
    });
  }

  stop(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.pendingRoots.clear();
  }

  private scheduleFlush(): void {
    if (this.rafId !== null) return;
    const schedule = typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame
      : (cb: FrameRequestCallback) => window.setTimeout(() => cb(performance.now()), 16);

    this.rafId = schedule(() => {
      this.rafId = null;
      this.flush();
    });
  }

  flush(): void {
    if (this.pendingRoots.size === 0) return;

    const uniquePosts = new Set<HTMLElement>();
    for (const root of this.pendingRoots) {
      if (!root.isConnected) continue;
      for (const post of findPostElements(root)) {
        uniquePosts.add(post);
      }
    }
    this.pendingRoots.clear();

    if (uniquePosts.size > 0) {
      this.onPostsFound(Array.from(uniquePosts));
    }
  }
}
