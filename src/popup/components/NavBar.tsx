import { LayoutDashboard, Layers, SlidersHorizontal, ShieldCheck } from 'lucide-react';

export type Screen = 'dashboard' | 'profiles' | 'editor' | 'settings' | 'privacy';

interface NavBarProps {
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

const NAV_ITEMS: { id: Exclude<Screen, 'editor'>; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'profiles', label: 'Profiles', icon: Layers },
  { id: 'settings', label: 'Settings', icon: SlidersHorizontal },
  { id: 'privacy', label: 'Privacy', icon: ShieldCheck },
];

export function NavBar({ activeScreen, onNavigate }: NavBarProps) {
  const current = activeScreen === 'editor' ? 'profiles' : activeScreen;

  return (
    <nav className="grid grid-cols-4 border-t border-emerald-500/15 bg-[#0c100e] px-2 py-1.5">
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = current === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            className={`flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
              isActive
                ? 'bg-emerald-500/12 text-emerald-400'
                : 'text-[#7c8c83] hover:text-[#e5f2eb]'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
