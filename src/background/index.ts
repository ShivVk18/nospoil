import { initializeStorageIfNeeded } from '../core/storage';

/**
 * Minimal MV3 background service worker.
 * Seeds default local settings and preset spoiler profiles on install.
 */
chrome.runtime.onInstalled.addListener(async () => {
  await initializeStorageIfNeeded();
});
