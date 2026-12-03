import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { createProfileId, parseCommaSeparatedTerms } from '../../core/profiles';
import type { SpoilerProfile } from '../../shared/types';
import { Toggle } from '../components/Toggle';

interface ProfileEditorPageProps {
  initialProfile: SpoilerProfile | null;
  onSave: (profile: SpoilerProfile) => Promise<void>;
  onCancel: () => void;
}

export function ProfileEditorPage({
  initialProfile,
  onSave,
  onCancel,
}: ProfileEditorPageProps) {
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [enabled, setEnabled] = useState(initialProfile?.enabled ?? true);
  const [titlesText, setTitlesText] = useState(
    initialProfile?.titles.join(', ') ?? ''
  );
  const [charactersText, setCharactersText] = useState(
    initialProfile?.characters.join(', ') ?? ''
  );
  const [keywordsText, setKeywordsText] = useState(
    initialProfile?.keywords.join(', ') ?? ''
  );
  const [phrasesText, setPhrasesText] = useState(
    initialProfile?.phrases.join(', ') ?? ''
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter a profile name.');
      return;
    }

    const titles = parseCommaSeparatedTerms(titlesText);
    const characters = parseCommaSeparatedTerms(charactersText);
    const keywords = parseCommaSeparatedTerms(keywordsText);
    const phrases = parseCommaSeparatedTerms(phrasesText);

    if (
      titles.length === 0 &&
      characters.length === 0 &&
      keywords.length === 0 &&
      phrases.length === 0
    ) {
      setError('Add at least one title, character, keyword, or spoiler phrase.');
      return;
    }

    setSaving(true);
    const now = Date.now();
    await onSave({
      id: initialProfile?.id ?? createProfileId(trimmedName),
      name: trimmedName,
      enabled,
      titles,
      characters,
      keywords,
      phrases,
      createdAt: initialProfile?.createdAt ?? now,
      updatedAt: now,
    });
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#8b92a2] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
        <h2 className="text-xs font-semibold text-white">
          {initialProfile ? 'Edit Profile' : 'New Spoiler Profile'}
        </h2>
        <div className="w-10" />
      </div>

      {error && (
        <div className="rounded-lg border border-[#e5534b]/40 bg-[#e5534b]/10 px-3 py-2 text-xs text-[#f2746d]">
          {error}
        </div>
      )}

      <div className="space-y-2.5 rounded-xl border border-emerald-500/15 bg-[#101512] p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <label className="mb-1 block text-[11px] font-medium text-[#9ca3af]">
              Profile Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Avengers: Doomsday"
              className="w-full rounded-lg border border-white/[0.08] bg-[#0d0e11] px-2.5 py-1.5 text-xs text-white placeholder-[#525866] focus:border-[#e5534b]/60 focus:outline-none"
            />
          </div>
          <div className="pt-4">
            <Toggle
              checked={enabled}
              onChange={setEnabled}
              label="Enable profile"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[#9ca3af]">
            Movies, Shows, or Events (comma-separated)
          </label>
          <input
            type="text"
            value={titlesText}
            onChange={(e) => setTitlesText(e.target.value)}
            placeholder="Avengers: Doomsday, Doomsday"
            className="w-full rounded-lg border border-white/[0.08] bg-[#0d0e11] px-2.5 py-1.5 text-xs text-white placeholder-[#525866] focus:border-[#e5534b]/60 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[#9ca3af]">
            Character Names
          </label>
          <input
            type="text"
            value={charactersText}
            onChange={(e) => setCharactersText(e.target.value)}
            placeholder="Doctor Doom, Reed Richards, Robert Downey Jr"
            className="w-full rounded-lg border border-white/[0.08] bg-[#0d0e11] px-2.5 py-1.5 text-xs text-white placeholder-[#525866] focus:border-[#e5534b]/60 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[#9ca3af]">
            Custom Keywords
          </label>
          <input
            type="text"
            value={keywordsText}
            onChange={(e) => setKeywordsText(e.target.value)}
            placeholder="Battleworld, Incursion"
            className="w-full rounded-lg border border-white/[0.08] bg-[#0d0e11] px-2.5 py-1.5 text-xs text-white placeholder-[#525866] focus:border-[#e5534b]/60 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[#9ca3af]">
            Specific Spoiler Phrases
          </label>
          <textarea
            rows={2}
            value={phrasesText}
            onChange={(e) => setPhrasesText(e.target.value)}
            placeholder="post credit scene, dies in doomsday"
            className="w-full resize-none rounded-lg border border-white/[0.08] bg-[#0d0e11] px-2.5 py-1.5 text-xs text-white placeholder-[#525866] focus:border-[#e5534b]/60 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-white/[0.08] bg-[#14161b] px-3.5 py-1.5 text-xs font-medium text-[#d1d5db] hover:bg-white/[0.06]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
        >
          <Check className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}
