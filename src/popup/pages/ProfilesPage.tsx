import { Plus, Pencil, Trash2 } from 'lucide-react';
import type { SpoilerProfile } from '../../shared/types';
import { Toggle } from '../components/Toggle';

interface ProfilesPageProps {
  profiles: SpoilerProfile[];
  onToggleProfile: (id: string, enabled: boolean) => void;
  onEditProfile: (profile: SpoilerProfile) => void;
  onCreateProfile: () => void;
  onDeleteProfile: (id: string) => void;
}

export function ProfilesPage({
  profiles,
  onToggleProfile,
  onEditProfile,
  onCreateProfile,
  onDeleteProfile,
}: ProfilesPageProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">Spoiler Profiles</h2>
          <p className="text-xs text-[#8b92a2]">
            Enable multiple profiles simultaneously
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateProfile}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-500"
        >
          <Plus className="h-3.5 w-3.5" />
          New Profile
        </button>
      </div>

      {profiles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 bg-[#14161b] p-6 text-center">
          <p className="text-xs text-[#8b92a2]">
            Create a spoiler profile to start filtering posts on X/Twitter.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {profiles.map((profile) => {
            const totalTerms =
              profile.titles.length +
              profile.characters.length +
              profile.keywords.length +
              profile.phrases.length;

            return (
              <div
                key={profile.id}
                className="rounded-xl border border-emerald-500/15 bg-[#101512] p-3 transition-colors hover:border-emerald-500/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-xs font-semibold text-white">
                        {profile.name}
                      </h3>
                      <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-[#9ca3af]">
                        {totalTerms} terms
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[11px] text-[#8b92a2]">
                      {[...profile.titles, ...profile.characters, ...profile.keywords]
                        .slice(0, 4)
                        .join(' · ') || 'No terms added'}
                    </p>
                  </div>
                  <Toggle
                    checked={profile.enabled}
                    onChange={(next) => onToggleProfile(profile.id, next)}
                    label={`Enable ${profile.name}`}
                  />
                </div>

                <div className="mt-2.5 flex items-center justify-end gap-2 border-t border-white/[0.05] pt-2">
                  <button
                    type="button"
                    onClick={() => onEditProfile(profile)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#d1d5db] hover:bg-white/[0.06] hover:text-white"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProfile(profile.id)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#9ca3af] hover:bg-[#e5534b]/15 hover:text-[#f2746d]"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
