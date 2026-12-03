import { useState } from 'react';
import { Shield } from 'lucide-react';
import type { SpoilerProfile } from '../shared/types';
import { NavBar, type Screen } from './components/NavBar';
import { useSpoilerShield } from './hooks/useSpoilerShield';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilesPage } from './pages/ProfilesPage';
import { ProfileEditorPage } from './pages/ProfileEditorPage';
import { SettingsPage } from './pages/SettingsPage';
import { PrivacyPage } from './pages/PrivacyPage';

export default function App() {
  const {
    loading,
    settings,
    profiles,
    stats,
    patchSettings,
    toggleProfile,
    saveProfile,
    deleteProfile,
    resetStats,
  } = useSpoilerShield();

  const [screen, setScreen] = useState<Screen>('dashboard');
  const [editingProfile, setEditingProfile] = useState<SpoilerProfile | null>(null);

  const openCreateProfile = () => {
    setEditingProfile(null);
    setScreen('editor');
  };

  const openEditProfile = (profile: SpoilerProfile) => {
    setEditingProfile(profile);
    setScreen('editor');
  };

  return (
    <div className="flex h-[540px] w-[380px] flex-col bg-[#090c0a] text-[#ecfdf5]">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-emerald-500/15 bg-[#0c100e] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/35 bg-emerald-500/15 text-emerald-400">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-semibold tracking-tight text-white">
                SpoilerShield
              </h1>
              <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.2 text-[9px] font-semibold uppercase tracking-wider text-emerald-300">
                Doomsday
              </span>
            </div>
            <p className="text-[11px] text-[#7c8c83]">Avengers: Doomsday Protocol</p>
          </div>
        </div>
        {settings && (
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
              settings.enabled
                ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-300'
                : 'border-white/10 bg-white/[0.05] text-[#7c8c83]'
            }`}
          >
            {settings.enabled ? 'Shield Up' : 'Paused'}
          </span>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-3.5">
        {loading || !settings || !stats ? (
          <div className="flex h-full items-center justify-center text-xs text-[#8b92a2]">
            Loading preferences...
          </div>
        ) : (
          <>
            {screen === 'dashboard' && (
              <DashboardPage
                settings={settings}
                profiles={profiles}
                stats={stats}
                onToggleProtection={(enabled) => void patchSettings({ enabled })}
                onToggleProfile={(id, enabled) => void toggleProfile(id, enabled)}
                onOpenProfiles={() => setScreen('profiles')}
              />
            )}

            {screen === 'profiles' && (
              <ProfilesPage
                profiles={profiles}
                onToggleProfile={(id, enabled) => void toggleProfile(id, enabled)}
                onEditProfile={openEditProfile}
                onCreateProfile={openCreateProfile}
                onDeleteProfile={(id) => void deleteProfile(id)}
              />
            )}

            {screen === 'editor' && (
              <ProfileEditorPage
                initialProfile={editingProfile}
                onSave={async (profile) => {
                  await saveProfile(profile);
                  setScreen('profiles');
                }}
                onCancel={() => setScreen('profiles')}
              />
            )}

            {screen === 'settings' && (
              <SettingsPage
                settings={settings}
                onUpdateSettings={(patch) => void patchSettings(patch)}
                onResetStats={() => void resetStats()}
              />
            )}

            {screen === 'privacy' && <PrivacyPage />}
          </>
        )}
      </main>

      {/* Bottom Navigation */}
      <NavBar activeScreen={screen} onNavigate={setScreen} />
    </div>
  );
}
