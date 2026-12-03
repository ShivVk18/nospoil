import { Shield } from 'lucide-react';

export default function App() {
  return (
    <div className="flex min-h-[520px] w-[380px] flex-col bg-[#0d0e11] text-[#f3f4f6]">
      <header className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e5534b]/15 text-[#e5534b]">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-white">SpoilerShield</h1>
            <p className="text-[11px] text-[#8b92a2]">Local spoiler protection</p>
          </div>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center p-4 text-xs text-[#8b92a2]">
        Initializing SpoilerShield...
      </main>
    </div>
  );
}
