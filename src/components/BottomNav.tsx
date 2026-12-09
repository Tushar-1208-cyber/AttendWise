import { CalendarDays, FileCheck2, Home, User } from 'lucide-react';

export type NavTab = 'home' | 'plan' | 'requests' | 'profile';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  plannedDaysCount: number;
  pendingRequestsCount: number;
}

const ITEMS: Array<{ id: NavTab; label: string; Icon: typeof Home }> = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'plan', label: 'Plan', Icon: CalendarDays },
  { id: 'requests', label: 'Requests', Icon: FileCheck2 },
  { id: 'profile', label: 'Profile', Icon: User },
];

export function BottomNav({
  activeTab,
  onSelectTab,
  plannedDaysCount,
  pendingRequestsCount,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--surface-primary)]/95 backdrop-blur-md px-2 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 gap-1 py-1.5">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          const badge =
            id === 'plan' && plannedDaysCount > 0
              ? plannedDaysCount
              : id === 'requests' && pendingRequestsCount > 0
                ? pendingRequestsCount
                : 0;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors active:scale-95 ${
                isActive
                  ? 'text-[var(--color-digii-red-tint)] dark:text-[#FF7070]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0.5 h-1 w-6 rounded-full bg-[var(--color-digii-red)]"
                  aria-hidden="true"
                />
              )}
              <div className="relative">
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
                {badge > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--color-digii-red)] px-1 text-[10px] font-bold text-white tabular-nums">
                    {badge}
                  </span>
                )}
              </div>
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
