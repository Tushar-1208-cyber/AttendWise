import React from 'react';
import { BookOpen, Moon, Sun, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DeviceFrameProps {
  children: React.ReactNode;
  isDark: boolean;
  onToggleTheme: () => void;
  isOffline: boolean;
}

export function DeviceFrame({
  children,
  isDark,
  onToggleTheme,
  isOffline,
}: DeviceFrameProps) {
  return (
    <div className="min-h-screen w-full bg-[var(--surface-backdrop)] text-[var(--text-primary)] transition-colors md:flex md:flex-col md:items-center md:justify-center md:py-3 md:px-4">
      {/* Desktop Top Utility Bar */}
      <div className="hidden md:flex w-full max-w-[420px] items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold tracking-wide uppercase text-[var(--heading-brand)]">
            AttendWise
          </span>
          <span className="rounded-full bg-[var(--surface-primary)] border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
            390 × 844
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link
            to="/case-study"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-digii-royal)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Case Study</span>
          </Link>
        </div>
      </div>

      {/* Device Shell: full screen on mobile, 390x844 frame on desktop */}
      <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--surface-secondary)] md:h-[844px] md:w-[390px] md:rounded-[40px] md:border-[8px] md:border-gray-900 dark:md:border-slate-800 md:shadow-[0_24px_60px_-15px_rgba(15,23,42,0.28)]">
        {/* Subtle top status bar on desktop frame */}
        <div className="hidden md:flex shrink-0 items-center justify-between bg-[var(--surface-primary)] px-6 pt-2.5 pb-1 text-[11px] font-semibold text-[var(--text-primary)] select-none">
          <span className="tabular-nums">9:41</span>
          <div className="h-4 w-24 rounded-full bg-gray-900 dark:bg-black" aria-hidden="true" />
          <span className="tabular-nums">5G • 88%</span>
        </div>

        {/* Offline Banner */}
        {isOffline && (
          <div
            role="status"
            className="shrink-0 flex items-center justify-center gap-1.5 bg-amber-500 px-3 py-1.5 text-xs font-semibold text-gray-950"
          >
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>You’re offline. Showing last synced attendance.</span>
          </div>
        )}

        {children}
      </div>

      {/* Desktop Footer Caption */}
      <p className="hidden md:block mt-3 text-center text-[11px] text-[var(--text-muted)]">
        Unofficial student concept for Digiicampus, not affiliated with Digii.
      </p>
    </div>
  );
}
