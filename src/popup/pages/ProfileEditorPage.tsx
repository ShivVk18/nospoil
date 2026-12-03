import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, ChevronDown, Sparkles } from 'lucide-react';
import { discoverContextForProfile } from '../../core/context';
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
  const [showAdvanced, setShowAdvanced] = useState(
    Boolean(
      initialProfile &&
        (initialProfile.titles.length > 0 ||
          initialProfile.characters.length > 0 ||
          initialProfile.keywords.length > 0 ||
          initialProfile.phrases.length > 0)
    )
  );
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

  const liveContext = useMemo(() => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    return discoverContextForProfile({
      id: initialProfile?.id ?? 'preview',
      name: trimmed,
      enabled,
      titles: parseCommaSeparatedTerms(titlesText),
      characters: parseCommaSeparatedTerms(charactersText),
      keywords: parseCommaSeparatedTerms(keywordsText),
      phrases: parseCommaSeparatedTerms(phrasesText),
      createdAt: 0,
      updatedAt: 0,
    });
  }, [name, enabled, titlesText, charactersText, keywordsText, phrasesText, initialProfile?.id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Enter a movie, show, anime, game, or event name.');
      return;
    }

    setSaving(true);
    const now = Date.now();
    await onSave({
      id: initialProfile?.id ?? createProfileId(trimmedName),
      name: trimmedName,
      enabled,
      titles: parseCommaSeparatedTerms(titlesText),
      characters: parseCommaSeparatedTerms(charactersText),
      keywords: parseCommaSeparatedTerms(keywordsText),
      phrases: parseCommaSeparatedTerms(phrasesText),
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

      {/* Primary Title Input — Only field required */}
      <div className="space-y-2.5 rounded-xl border border-emerald-500/15 bg-[#101512] p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <label className="mb-1 block text-[11px] font-medium text-[#9ca3af]">
              Movie, Show, Anime, Game, or Event
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Avengers: Doomsday"
              className="w-full rounded-lg border border-white/[0.08] bg-[#090c0a] px-2.5 py-1.5 text-xs text-white placeholder-[#525866] focus:border-emerald-500/60 focus:outline-none"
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

        {/* Live Automatic Context Discovery Preview */}
        {liveContext && (
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {liveContext.hasRichContext
                  ? 'Automatic Context Discovered'
                  : 'Dynamic Semantic Context Active'}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#9ca3af]">
              {liveContext.characters.length > 0
                ? `Tracking ${liveContext.characters.slice(0, 5).join(', ')}${
                    liveContext.characters.length > 5
                      ? ` +${liveContext.characters.length - 5} more`
                      : ''
                  } and ${liveContext.plotTerms.length} plot terms automatically.`
                : `Automatically detects plot revelations, leaks, deaths, and endings referencing "${liveContext.profileName}" without requiring keyword lists.`}
            </p>
          </div>
        )}
      </div>

      {/* Optional Advanced Overrides */}
      <div className="rounded-xl border border-emerald-500/15 bg-[#101512]">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-[#9ca3af] hover:text-white"
        >
          <span>Advanced: Custom Keywords (Optional)</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              showAdvanced ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showAdvanced && (
          <div className="space-y-2.5 border-t border-white/[0.06] p-3.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#9ca3af]">
                Alternate Titles / Aliases
              </label>
              <input
                type="text"
                value={titlesText}
                onChange={(e) => setTitlesText(e.target.value)}
                placeholder="Optional extra aliases"
                className="w-full rounded-lg border border-white/[0.08] bg-[#090c0a] px-2.5 py-1.5 text-xs text-white placeholder-[#525866] focus:border-emerald-500/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#9ca3af]">
                Extra Character Names
              </label>
              <input
                type="text"
                value={charactersText}
                onChange={(e) => setCharactersText(e.target.value)}
                placeholder="Optional extra characters"
                className="w-full rounded-lg border border-white/[0.08] bg-[#090c0a] px-2.5 py-1.5 text-xs text-white placeholder-[#525866] focus:border-emerald-500/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#9ca3af]">
                Extra Keywords
              </label>
              <input
                type="text"
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="Optional franchise terms"
                className="w-full rounded-lg border border-white/[0.08] bg-[#090c0a] px-2.5 py-1.5 text-xs text-white placeholder-[#525866] focus:border-emerald-500/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#9ca3af]">
                Explicit Spoiler Phrases
              </label>
              <textarea
                rows={2}
                value={phrasesText}
                onChange={(e) => setPhrasesText(e.target.value)}
                placeholder="Optional exact phrases to always block"
                className="w-full resize-none rounded-lg border border-white/[0.08] bg-[#090c0a] px-2.5 py-1.5 text-xs text-white placeholder-[#525866] focus:border-emerald-500/60 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-white/[0.08] bg-[#101512] px-3.5 py-1.5 text-xs font-medium text-[#d1d5db] hover:bg-white/[0.06]"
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
