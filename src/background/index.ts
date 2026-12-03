import { DEFAULT_SETTINGS, STORAGE_KEYS, createDefaultStats } from '../shared/constants';

/**
 * Minimal MV3 background service worker.
 * Initializes default local storage on first install without collecting
 * any user data, browsing history, or tweet content.
 */
chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get([
    STORAGE_KEYS.SETTINGS,
    STORAGE_KEYS.STATS,
  ]);

  const updates: Record<string, unknown> = {};
  if (!existing[STORAGE_KEYS.SETTINGS]) {
    updates[STORAGE_KEYS.SETTINGS] = DEFAULT_SETTINGS;
  }
  if (!existing[STORAGE_KEYS.STATS]) {
    updates[STORAGE_KEYS.STATS] = createDefaultStats();
  }

  if (Object.keys(updates).length > 0) {
    await chrome.storage.local.set(updates);
  }
});
