import { EyeOff, Eye, AlertTriangle, RotateCcw } from 'lucide-react';
import type {
  ExtensionSettings,
  ProtectionMode,
  SensitivityLevel,
} from '../../shared/types';

interface SettingsPageProps {
  settings: ExtensionSettings;
  onUpdateSettings: (patch: Partial<ExtensionSettings>) => void;
  onResetStats: () => void;
}

const MODES: {
  id: ProtectionMode;
  label: string;
  description: string;
  icon: typeof EyeOff;
}[] = [
  {
    id: 'blur',
    label: 'Blur',
    description: 'Obscures post content behind a blur with a Reveal Anyway button.',
    icon: EyeOff,
  },
  {
    id: 'hide',
    label: 'Hide',
    description: 'Replaces the post entirely with a compact spoiler warning card.',
    icon: Eye,
  },
  {
    id: 'warning',
    label: 'Warning only',
    description: 'Shows a spoiler banner above the post without hiding its text.',
    icon: AlertTriangle,
  },
];

const SENSITIVITIES: {
  id: SensitivityLevel;
  label: string;
  description: string;
}[] = [
  {
    id: 'low',
    label: 'Low',
    description: 'Exact keyword, phrase, and multi-word title/character matches only.',
  },
  {
    id: 'medium',
    label: 'Medium (Recommended)',
    description:
      'Adds hashtag matching and contextual spoiler words (e.g. "leaked", "ending", "dies").',
  },
  {
    id: 'aggressive',
    label: 'Aggressive',
    description:
      'Matches any title/character mention and combinations of related profile keywords.',
  },
];

export function SettingsPage({
  settings,
  onUpdateSettings,
  onResetStats,
}: SettingsPageProps) {
  return (
    <div className="space-y-4">
      {/* Protection Mode */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8b92a2]">
          Protection Mode
        </h2>
        <div className="space-y-1.5">
          {MODES.map(({ id, label, description, icon: Icon }) => {
            const selected = settings.protectionMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateSettings({ protectionMode: id })}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                  selected
                    ? 'border-emerald-500/50 bg-emerald-500/10'
                    : 'border-emerald-500/15 bg-[#101512] hover:border-emerald-500/30'
                }`}
              >
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    selected ? 'text-emerald-400' : 'text-[#7c8c83]'
                  }`}
                />
                <div>
                  <p className="text-xs font-semibold text-white">{label}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#8b92a2]">
                    {description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Detection Sensitivity */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8b92a2]">
          Detection Sensitivity
        </h2>
        <div className="space-y-1.5">
          {SENSITIVITIES.map(({ id, label, description }) => {
            const selected = settings.sensitivity === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateSettings({ sensitivity: id })}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${
                  selected
                    ? 'border-emerald-500/50 bg-emerald-500/10'
                    : 'border-emerald-500/15 bg-[#101512] hover:border-emerald-500/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">{label}</span>
                  <span
                    className={`h-2.5 w-2.5 rounded-full border ${
                      selected
                        ? 'border-emerald-400 bg-emerald-400'
                        : 'border-white/20 bg-transparent'
                    }`}
                  />
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#8b92a2]">
                  {description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Local Stats Reset */}
      <section className="flex items-center justify-between rounded-xl border border-emerald-500/15 bg-[#101512] px-3.5 py-2.5">
        <div>
          <p className="text-xs font-medium text-white">Protection Counters</p>
          <p className="text-[11px] text-[#8b92a2]">Reset local hidden post counts</p>
        </div>
        <button
          type="button"
          onClick={onResetStats}
          className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-[#d1d5db] hover:bg-white/[0.08]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </section>
    </div>
  );
}
