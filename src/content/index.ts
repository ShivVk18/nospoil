import './content.css';
import { detectSpoilers } from '../core/detector';
import {
  getStorageState,
  recordSpoilerHit,
  subscribeToStorageChanges,
} from '../core/storage';
import type { ExtensionSettings, SpoilerProfile } from '../shared/types';
import { FeedObserver } from './observer';
import {
  PostRegistry,
  extractPostText,
  findPostElements,
  hashTextSignature,
} from './postProcessor';
import { applyProtection, removeProtection } from './spoilerOverlay';

class SpoilerShieldController {
  private settings: ExtensionSettings | null = null;
  private profiles: SpoilerProfile[] = [];
  private readonly registry = new PostRegistry();
  private readonly trackedPosts = new Set<HTMLElement>();
  private readonly countedSignatures = new Set<string>();
  private observer: FeedObserver | null = null;

  async init(): Promise<void> {
    const state = await getStorageState();
    this.settings = state.settings;
    this.profiles = state.profiles;

    this.scanAllPosts();

    this.observer = new FeedObserver((posts) => {
      this.processPosts(posts);
    });
    this.observer.start(document.body);

    subscribeToStorageChanges((changes) => {
      let shouldReevaluate = false;
      if (changes.settings) {
        this.settings = changes.settings;
        shouldReevaluate = true;
      }
      if (changes.profiles) {
        this.profiles = changes.profiles;
        shouldReevaluate = true;
      }
      if (shouldReevaluate) {
        this.reevaluateAllPosts();
      }
    });
  }

  private scanAllPosts(): void {
    const posts = findPostElements(document);
    this.processPosts(posts);
  }

  private reevaluateAllPosts(): void {
    // Prune detached DOM nodes from trackedPosts
    for (const post of this.trackedPosts) {
      if (!post.isConnected) {
        this.trackedPosts.delete(post);
      }
    }

    const posts = findPostElements(document);
    for (const post of posts) {
      this.trackedPosts.add(post);
    }

    for (const post of this.trackedPosts) {
      this.evaluatePost(post, true);
    }
  }

  private processPosts(posts: HTMLElement[]): void {
    for (const post of posts) {
      this.trackedPosts.add(post);
      this.evaluatePost(post, false);
    }
  }

  private evaluatePost(postEl: HTMLElement, forceReevaluate: boolean): void {
    if (!this.settings) return;

    if (!this.settings.enabled) {
      removeProtection(postEl);
      const existing = this.registry.get(postEl);
      if (existing) {
        this.registry.set(postEl, { ...existing, protected: false });
      }
      return;
    }

    const text = extractPostText(postEl);
    if (!text) return;

    const signature = hashTextSignature(text);
    const existing = this.registry.get(postEl);

    // Never re-hide a post the user explicitly revealed (unless its text changed)
    if (existing && existing.textSignature === signature) {
      if (existing.revealed) return;
      if (!forceReevaluate) return;
    }

    const detection = detectSpoilers(text, this.profiles, this.settings.sensitivity);

    if (!detection.isSpoiler) {
      removeProtection(postEl);
      this.registry.set(postEl, {
        textSignature: signature,
        revealed: false,
        protected: false,
      });
      return;
    }

    applyProtection(postEl, this.settings.protectionMode, detection, (revealedEl) => {
      this.registry.markRevealed(revealedEl);
    });

    this.registry.set(postEl, {
      textSignature: signature,
      revealed: false,
      protected: true,
    });

    if (!this.countedSignatures.has(signature) && detection.matchedProfile) {
      if (this.countedSignatures.size >= 2000) {
        this.countedSignatures.clear();
      }
      this.countedSignatures.add(signature);
      void recordSpoilerHit(detection.matchedProfile.id);
    }
  }
}

const controller = new SpoilerShieldController();
void controller.init();
