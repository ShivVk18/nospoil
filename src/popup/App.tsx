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
    <div className="flex h-[540px] w-[380px] flex-col bg-[#0d0e11] text-[#f3f4f6]">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-white/[0.07] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5534b]/30 bg-[#e5534b]/15 text-[#f2746d]">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-white">
              SpoilerShield
            </h1>
            <p className="text-[11px] text-[#8b92a2]">X / Twitter protection</p>
          </div>
        </div>
        {settings && (
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
              settings.enabled
                ? 'bg-emerald-500/12 text-emerald-400'
                : 'bg-white/[0.06] text-[#8b92a2]'
            }`}
          >
            {settings.enabled ? 'Active' : 'Paused'}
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
