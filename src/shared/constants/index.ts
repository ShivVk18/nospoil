import type { ExtensionSettings, ProtectionStats, StorageSchema } from '../types';

export const STORAGE_KEYS = {
  SETTINGS: 'spoilershield_settings',
  PROFILES: 'spoilershield_profiles',
  STATS: 'spoilershield_stats',
} as const;

export const DEFAULT_SETTINGS: ExtensionSettings = {
  enabled: true,
  sensitivity: 'medium',
  protectionMode: 'blur',
};

export function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDefaultStats(): ProtectionStats {
  return {
    totalHidden: 0,
    hiddenToday: 0,
    lastResetDate: getLocalDateString(),
    profileHits: {},
  };
}

/**
 * Contextual spoiler indicator terms used in Medium and Aggressive sensitivity
 * when paired with a profile's titles, characters, or keywords.
 */
export const SPOILER_CONTEXT_TERMS: readonly string[] = [
  'spoiler',
  'spoilers',
  'leaked',
  'leak',
  'leaks',
  'ending',
  'finale',
  'dies',
  'died',
  'death',
  'killed',
  'kills',
  'twist',
  'plot twist',
  'post credit',
  'post-credit',
  'mid credit',
  'mid-credit',
  'cameo',
  'cameos',
  'reveals',
  'revealed',
  'betrays',
  'betrayed',
  'sacrifices',
  'resurrected',
  'final scene',
  'climax',
  'episode',
  'chapter',
];

export const DEFAULT_STORAGE: StorageSchema = {
  settings: DEFAULT_SETTINGS,
  profiles: [],
  stats: createDefaultStats(),
};
