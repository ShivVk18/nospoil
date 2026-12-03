import type { DetectionResult, SensitivityLevel, SpoilerProfile } from '../../shared/types';
import { hashTextSignature } from '../../content/postProcessor';

/**
 * Bounded LRU cache for classification results.
 * Keys use non-cryptographic hashes so raw post text is never persisted or cached.
 */
export class DetectionCache {
  private readonly maxEntries: number;
  private readonly store = new Map<string, DetectionResult>();

  constructor(maxEntries = 1500) {
    this.maxEntries = maxEntries;
  }

  buildKey(
    textSignature: string,
    profiles: SpoilerProfile[],
    sensitivity: SensitivityLevel
  ): string {
    const activeHash = hashTextSignature(
      profiles
        .filter((p) => p.enabled)
        .map((p) => `${p.id}:${p.updatedAt}:${p.name}`)
        .join('|')
    );
    return `${textSignature}::${activeHash}::${sensitivity}`;
  }

  get(key: string): DetectionResult | undefined {
    const hit = this.store.get(key);
    if (!hit) return undefined;
    // Refresh LRU order
    this.store.delete(key);
    this.store.set(key, hit);
    return hit;
  }

  set(key: string, result: DetectionResult): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, result);
  }

  clear(): void {
    this.store.clear();
  }
}
