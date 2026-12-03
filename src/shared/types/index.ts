export type SensitivityLevel = 'low' | 'medium' | 'aggressive';

export type ProtectionMode = 'blur' | 'hide' | 'warning';

export interface SpoilerProfile {
  id: string;
  name: string;
  enabled: boolean;
  /** General topic / custom keywords */
  keywords: string[];
  /** Character names (e.g., "Doctor Doom", "Robert Downey Jr") */
  characters: string[];
  /** Movie, show, anime, or event names (e.g., "Avengers: Doomsday") */
  titles: string[];
  /** Specific high-signal spoiler phrases (e.g., "post credit scene", "dies in") */
  phrases: string[];
  createdAt: number;
  updatedAt: number;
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
  matchedProfile: SpoilerProfile | null;
  matchedProfiles: SpoilerProfile[];
  matchedKeywords: string[];
  score: number;
  reason: string;
}

/**
 * Optional local classifier interface so an on-device NLP/WebGPU model
 * can be plugged in later without changing the content script or UI.
 */
export interface LocalClassifier {
  readonly name: string;
  classify(text: string, profiles: SpoilerProfile[]): Promise<DetectionResult> | DetectionResult;
}
