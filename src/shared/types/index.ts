export type SensitivityLevel = 'low' | 'medium' | 'aggressive';

export type ProtectionMode = 'blur' | 'hide' | 'warning';

export type SpoilerCategory =
  | 'SAFE'
  | 'POTENTIAL SPOILER'
  | 'MAJOR SPOILER'
  | 'LEAK';

export interface SpoilerProfile {
  id: string;
  name: string;
  enabled: boolean;
  /** Optional advanced custom keywords */
  keywords: string[];
  /** Optional advanced character names */
  characters: string[];
  /** Optional advanced alternate titles */
  titles: string[];
  /** Optional advanced explicit spoiler phrases */
  phrases: string[];
  createdAt: number;
  updatedAt: number;
}

export interface DiscoveredContext {
  profileId: string;
  profileName: string;
  /** Automatically discovered + user-supplied titles/aliases */
  titles: string[];
  /** Automatically discovered + user-supplied characters/entities */
  characters: string[];
  /** Franchise/universe terms (e.g., MCU, Multiverse, Earth-616) */
  franchiseTerms: string[];
  /** Domain-specific plot terminology */
  plotTerms: string[];
  /** Explicit user-supplied phrases (advanced) */
  explicitPhrases: string[];
  /** Whether a rich built-in knowledge entry matched this title */
  hasRichContext: boolean;
}

export interface ExtensionSettings {
  enabled: boolean;
  sensitivity: SensitivityLevel;
  protectionMode: ProtectionMode;
}

export interface ProtectionStats {
  totalHidden: number;
  hiddenToday: number;
  lastResetDate: string; // YYYY-MM-DD local date
  profileHits: Record<string, number>;
}

export interface StorageSchema {
  settings: ExtensionSettings;
  profiles: SpoilerProfile[];
  stats: ProtectionStats;
}

export interface DetectionResult {
  isSpoiler: boolean;
  category: SpoilerCategory;
  /** 0-100 confidence score */
  confidence: number;
  matchedProfile: SpoilerProfile | null;
  matchedProfiles: SpoilerProfile[];
  matchedKeywords: string[];
  reason: string;
}

/**
 * Optional inference provider abstraction for future local NLP / Transformers.js
 * or user-configured local inference (e.g. WebGPU/ONNX).
 * Must never silently send browsing data to external services.
 */
export interface InferenceProvider {
  readonly name: string;
  readonly isLocal: boolean;
  classify(
    text: string,
    contexts: DiscoveredContext[]
  ): Promise<Pick<DetectionResult, 'category' | 'confidence' | 'reason'> | null>;
}
