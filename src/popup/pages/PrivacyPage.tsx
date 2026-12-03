import { Lock, Cpu, Globe, Database } from 'lucide-react';

const GUARANTEES = [
  {
    icon: Cpu,
    title: 'Hybrid Local Semantic Engine',
    description:
      'Combines automatic title context discovery with local intent classification (SAFE, POTENTIAL SPOILER, MAJOR SPOILER, LEAK). No external AI APIs or remote servers are ever called.',
  },
  {
    icon: Database,
    title: 'Zero Tweet Content Stored',
    description:
      'SpoilerShield never saves tweet text, author handles, or URLs. In-memory classification caching uses non-cryptographic hashes only.',
  },
  {
    icon: Globe,
    title: 'Honest Limitations',
    description:
      'No local classifier guarantees 100% spoiler detection. Ambiguous reactions are separated from major plot revelations, and you can always reveal any post in one click.',
  },
  {
    icon: Lock,
    title: 'No Tracking or Analytics',
    description:
      'Zero telemetry, zero third-party SDKs, and zero background network requests.',
  },
];

export function PrivacyPage() {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-emerald-500/20 bg-[#101512] p-3.5">
        <h2 className="text-sm font-semibold text-white">Privacy-First Architecture</h2>
        <p className="mt-1 text-xs leading-relaxed text-[#8b92a2]">
          SpoilerShield is designed so your social feed never leaves your device.
        </p>
      </div>

      <div className="space-y-2">
        {GUARANTEES.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="flex items-start gap-3 rounded-xl border border-emerald-500/15 bg-[#101512] p-3"
          >
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/12 text-emerald-400">
              <Icon className="h-3.5 w-3.5" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-white">{title}</h3>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#8b92a2]">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <p className="pt-1 text-center text-[11px] text-[#6b7280]">
        SpoilerShield v1.0.0 · Local MV3 Extension
      </p>
    </div>
  );
}
