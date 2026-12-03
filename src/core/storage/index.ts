import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  createDefaultStats,
  getLocalDateString,
} from '../../shared/constants';
import type {
  ExtensionSettings,
  ProtectionStats,
  SpoilerProfile,
  StorageSchema,
} from '../../shared/types';
import { createDefaultProfiles } from '../profiles';

function hasChromeStorage(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local);
}

const memoryFallback: Record<string, unknown> = {};

async function storageGet<T>(keys: string[]): Promise<Record<string, T>> {
  if (hasChromeStorage()) {
    return (await chrome.storage.local.get(keys)) as Record<string, T>;
  }
  const out: Record<string, T> = {};
  for (const key of keys) {
    if (key in memoryFallback) {
      out[key] = memoryFallback[key] as T;
    }
  }
  return out;
}

async function storageSet(items: Record<string, unknown>): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.local.set(items);
    return;
  }
  Object.assign(memoryFallback, items);
}

function normalizeStatsForToday(stats: ProtectionStats): ProtectionStats {
  const today = getLocalDateString();
  if (stats.lastResetDate !== today) {
    return {
      ...stats,
      hiddenToday: 0,
      lastResetDate: today,
    };
  }
  return stats;
}

export async function initializeStorageIfNeeded(): Promise<StorageSchema> {
  const raw = await storageGet<unknown>([
    STORAGE_KEYS.SETTINGS,
    STORAGE_KEYS.PROFILES,
    STORAGE_KEYS.STATS,
  ]);

  const updates: Record<string, unknown> = {};

  const settings =
    (raw[STORAGE_KEYS.SETTINGS] as ExtensionSettings | undefined) ?? DEFAULT_SETTINGS;
  if (!raw[STORAGE_KEYS.SETTINGS]) {
    updates[STORAGE_KEYS.SETTINGS] = settings;
  }

  const profiles =
    (raw[STORAGE_KEYS.PROFILES] as SpoilerProfile[] | undefined) ??
    createDefaultProfiles();
  if (!raw[STORAGE_KEYS.PROFILES]) {
    updates[STORAGE_KEYS.PROFILES] = profiles;
  }

  const existingStats = raw[STORAGE_KEYS.STATS] as ProtectionStats | undefined;
  const stats = existingStats ? normalizeStatsForToday(existingStats) : createDefaultStats();
  if (!existingStats || stats.lastResetDate !== existingStats.lastResetDate) {
    updates[STORAGE_KEYS.STATS] = stats;
  }

  if (Object.keys(updates).length > 0) {
    await storageSet(updates);
  }

  return { settings, profiles, stats };
}

export async function getStorageState(): Promise<StorageSchema> {
  return initializeStorageIfNeeded();
}

export async function updateSettings(
  patch: Partial<ExtensionSettings>
): Promise<ExtensionSettings> {
  const { settings } = await getStorageState();
  const next: ExtensionSettings = { ...settings, ...patch };
  await storageSet({ [STORAGE_KEYS.SETTINGS]: next });
  return next;
}

export async function saveProfiles(profiles: SpoilerProfile[]): Promise<SpoilerProfile[]> {
  await storageSet({ [STORAGE_KEYS.PROFILES]: profiles });
  return profiles;
}

export async function upsertProfile(profile: SpoilerProfile): Promise<SpoilerProfile[]> {
  const { profiles } = await getStorageState();
  const idx = profiles.findIndex((p) => p.id === profile.id);
  const next =
    idx >= 0
      ? profiles.map((p, i) => (i === idx ? profile : p))
      : [profile, ...profiles];
  await saveProfiles(next);
  return next;
}

export async function deleteProfile(profileId: string): Promise<SpoilerProfile[]> {
  const { profiles } = await getStorageState();
  const next = profiles.filter((p) => p.id !== profileId);
  await saveProfiles(next);
  return next;
}

export async function toggleProfile(
  profileId: string,
  enabled: boolean
): Promise<SpoilerProfile[]> {
  const { profiles } = await getStorageState();
  const next = profiles.map((p) =>
    p.id === profileId ? { ...p, enabled, updatedAt: Date.now() } : p
  );
  await saveProfiles(next);
  return next;
}

/**
 * Increments local protection counters. Never stores post text, authors, or URLs.
 */
export async function recordSpoilerHit(profileId: string): Promise<ProtectionStats> {
  const { stats } = await getStorageState();
  const current = normalizeStatsForToday(stats);
  const next: ProtectionStats = {
    ...current,
    totalHidden: current.totalHidden + 1,
    hiddenToday: current.hiddenToday + 1,
    profileHits: {
      ...current.profileHits,
      [profileId]: (current.profileHits[profileId] ?? 0) + 1,
    },
  };
  await storageSet({ [STORAGE_KEYS.STATS]: next });
  return next;
}

export async function resetStats(): Promise<ProtectionStats> {
  const fresh = createDefaultStats();
  await storageSet({ [STORAGE_KEYS.STATS]: fresh });
  return fresh;
}

export function subscribeToStorageChanges(
  onChange: (changes: Partial<StorageSchema>) => void
): () => void {
  if (!hasChromeStorage() || !chrome.storage.onChanged) {
    return () => {};
  }

  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName: string
  ) => {
    if (areaName !== 'local') return;
    const partial: Partial<StorageSchema> = {};
    if (changes[STORAGE_KEYS.SETTINGS]?.newValue) {
      partial.settings = changes[STORAGE_KEYS.SETTINGS].newValue as ExtensionSettings;
    }
    if (changes[STORAGE_KEYS.PROFILES]?.newValue) {
      partial.profiles = changes[STORAGE_KEYS.PROFILES].newValue as SpoilerProfile[];
    }
    if (changes[STORAGE_KEYS.STATS]?.newValue) {
      partial.stats = changes[STORAGE_KEYS.STATS].newValue as ProtectionStats;
    }
    if (Object.keys(partial).length > 0) {
      onChange(partial);
    }
  };

  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
