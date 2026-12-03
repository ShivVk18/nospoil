import { Shield, ShieldOff, Flame, ChevronRight, EyeOff } from 'lucide-react';
import { discoverContextForProfile } from '../../core/context';
import type { ExtensionSettings, ProtectionStats, SpoilerProfile } from '../../shared/types';
import { Toggle } from '../components/Toggle';

interface DashboardPageProps {
  settings: ExtensionSettings;
  profiles: SpoilerProfile[];
  stats: ProtectionStats;
  onToggleProtection: (enabled: boolean) => void;
  onToggleProfile: (id: string, enabled: boolean) => void;
  onOpenProfiles: () => void;
}

export function DashboardPage({
  settings,
  profiles,
  stats,
  onToggleProtection,
  onToggleProfile,
  onOpenProfiles,
}: DashboardPageProps) {
  const activeProfiles = profiles.filter((p) => p.enabled);

  // Determine most frequently triggered profile
  let topProfileName = 'None yet';
  let topHits = 0;
  for (const [profileId, hits] of Object.entries(stats.profileHits)) {
    if (hits > topHits) {
      const found = profiles.find((p) => p.id === profileId);
      if (found) {
        topHits = hits;
        topProfileName = found.name;
      }
    }
  }

  return (
    <div className="space-y-3.5">
      {/* Protection Status Card */}
      <section className="rounded-xl border border-emerald-500/20 bg-[#101512] p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                settings.enabled
                  ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-400'
                  : 'border-white/10 bg-white/[0.04] text-[#6b7280]'
              }`}
            >
              {settings.enabled ? (
                <Shield className="h-4 w-4" />
              ) : (
                <ShieldOff className="h-4 w-4" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white">
                  {settings.enabled ? 'Protection Active' : 'Protection Paused'}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    settings.enabled ? 'bg-emerald-400' : 'bg-[#6b7280]'
                  }`}
                />
              </div>
              <p className="text-xs text-[#8b92a2]">
                {settings.enabled
                  ? `${activeProfiles.length} active ${
                      activeProfiles.length === 1 ? 'profile' : 'profiles'
                    } · ${settings.protectionMode} mode`
                  : 'Posts on X/Twitter are currently unfiltered'}
              </p>
            </div>
          </div>
          <Toggle
            checked={settings.enabled}
            onChange={onToggleProtection}
            label="Toggle spoiler protection"
          />
        </div>
      </section>

      {/* Metrics Grid */}
      <section className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-emerald-500/15 bg-[#101512] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7c8c83]">
            <EyeOff className="h-3.5 w-3.5 text-emerald-400" />
            <span>Hidden Today</span>
          </div>
          <p className="mt-1.5 text-xl font-semibold tracking-tight text-white">
            {stats.hiddenToday}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/15 bg-[#101512] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7c8c83]">
            <Shield className="h-3.5 w-3.5 text-emerald-400/80" />
            <span>Total Hidden</span>
          </div>
          <p className="mt-1.5 text-xl font-semibold tracking-tight text-white">
            {stats.totalHidden}
          </p>
        </div>
      </section>

      {/* Most Triggered Profile */}
      <section className="flex items-center justify-between rounded-xl border border-emerald-500/15 bg-[#101512] px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <Flame className="h-4 w-4 text-emerald-400" />
          <div>
            <p className="text-[11px] text-[#7c8c83]">Most triggered profile</p>
            <p className="text-xs font-medium text-white">{topProfileName}</p>
          </div>
        </div>
        {topHits > 0 && (
          <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-300">
            {topHits} {topHits === 1 ? 'hit' : 'hits'}
          </span>
        )}
      </section>

      {/* Active Spoiler Profiles */}
      <section className="rounded-xl border border-emerald-500/15 bg-[#101512] p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#7c8c83]">
            Spoiler Profiles
          </h2>
          <button
            type="button"
            onClick={onOpenProfiles}
            className="inline-flex items-center gap-0.5 text-xs font-medium text-emerald-400 hover:text-emerald-300"
          >
            Manage
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {profiles.length === 0 ? (
          <p className="py-3 text-center text-xs text-[#6b7280]">
            No profiles configured yet.
          </p>
        ) : (
          <div className="space-y-2">
            {profiles.slice(0, 4).map((profile) => {
              const ctx = discoverContextForProfile(profile);

              return (
                <div
                  key={profile.id}
                  className="flex items-center justify-between rounded-lg border border-emerald-500/10 bg-[#151c18] px-3 py-2"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-medium text-white">
                      {profile.name}
                    </p>
                    <p className="text-[11px] text-[#8b92a2]">
                      {ctx.hasRichContext
                        ? `Auto-context · ${ctx.characters.length} entities`
                        : 'Semantic protection'}
                    </p>
                  </div>
                  <Toggle
                    checked={profile.enabled}
                    onChange={(next) => onToggleProfile(profile.id, next)}
                    label={`Toggle ${profile.name}`}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
