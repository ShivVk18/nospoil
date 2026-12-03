import { useCallback, useEffect, useState } from 'react';
import {
  deleteProfile,
  getStorageState,
  resetStats,
  subscribeToStorageChanges,
  toggleProfile,
  updateSettings,
  upsertProfile,
} from '../../core/storage';
import type {
  ExtensionSettings,
  ProtectionStats,
  SpoilerProfile,
} from '../../shared/types';

export function useSpoilerShield() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<ExtensionSettings | null>(null);
  const [profiles, setProfiles] = useState<SpoilerProfile[]>([]);
  const [stats, setStats] = useState<ProtectionStats | null>(null);

  useEffect(() => {
    let mounted = true;

    void getStorageState().then((data) => {
      if (!mounted) return;
      setSettings(data.settings);
      setProfiles(data.profiles);
      setStats(data.stats);
      setLoading(false);
    });

    const unsubscribe = subscribeToStorageChanges((changes) => {
      if (changes.settings) setSettings(changes.settings);
      if (changes.profiles) setProfiles(changes.profiles);
      if (changes.stats) setStats(changes.stats);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const patchSettings = useCallback(async (patch: Partial<ExtensionSettings>) => {
    const next = await updateSettings(patch);
    setSettings(next);
  }, []);

  const handleToggleProfile = useCallback(async (id: string, enabled: boolean) => {
    const next = await toggleProfile(id, enabled);
    setProfiles(next);
  }, []);

  const handleSaveProfile = useCallback(async (profile: SpoilerProfile) => {
    const next = await upsertProfile(profile);
    setProfiles(next);
  }, []);

  const handleDeleteProfile = useCallback(async (id: string) => {
    const next = await deleteProfile(id);
    setProfiles(next);
  }, []);

  const handleResetStats = useCallback(async () => {
    const next = await resetStats();
    setStats(next);
  }, []);

  return {
    loading,
    settings,
    profiles,
    stats,
    patchSettings,
    toggleProfile: handleToggleProfile,
    saveProfile: handleSaveProfile,
    deleteProfile: handleDeleteProfile,
    resetStats: handleResetStats,
  };
}
