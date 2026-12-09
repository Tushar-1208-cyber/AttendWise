import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Moon,
  RefreshCw,
  Sun,
  User,
  WifiOff,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { STUDENT_PROFILE } from '../data/mockData';

interface ProfileScreenProps {
  isDark: boolean;
  onToggleTheme: () => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  onSimulateLoading: () => void;
  onSimulateError: () => void;
  onLoadPreset: (preset: 'safe' | 'risk') => void;
}

export function ProfileScreen({
  isDark,
  onToggleTheme,
  isOffline,
  onToggleOffline,
  onSimulateLoading,
  onSimulateError,
  onLoadPreset,
}: ProfileScreenProps) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-8">
        <h1 className="mb-4 text-xl font-extrabold tracking-tight text-[var(--heading-brand)]">
          Profile
        </h1>

        {/* Student Card */}
        <div className="mb-4 flex items-center gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-4 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-digii-royal)] text-white">
            <User className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[var(--text-primary)]">
              {STUDENT_PROFILE.name}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {STUDENT_PROFILE.usn} • {STUDENT_PROFILE.semester}
            </p>
            <p className="truncate text-xs text-[var(--text-secondary)]">
              Mentor: {STUDENT_PROFILE.mentorName}
            </p>
          </div>
        </div>

        {/* Appearance & Case Study Link */}
        <div className="mb-4 space-y-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)]"
          >
            <span className="flex items-center gap-2.5">
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span>{isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}</span>
            </span>
            <span className="text-xs font-bold text-[var(--text-muted)]">
              {isDark ? 'Dark' : 'Light'}
            </span>
          </button>

          <Link
            to="/case-study"
            className="flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-[var(--color-digii-royal)]/30 bg-[var(--color-digii-royal)]/10 px-4 py-3 text-sm font-bold text-[var(--color-digii-royal)] dark:text-[#7AA6FF]"
          >
            <span className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Open UX Case Study</span>
            </span>
            <span>→</span>
          </Link>
        </div>

        {/* Prototype State Controls for Reviewers */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Prototype Demo States
          </h3>
          <p className="mt-0.5 mb-3 text-xs text-[var(--text-secondary)]">
            Test edge states & scenarios directly:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onLoadPreset('safe')}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[#00D647]" aria-hidden="true" />
              <span>All-safe (Fri)</span>
            </button>
            <button
              type="button"
              onClick={() => onLoadPreset('risk')}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-[#FF0000]" aria-hidden="true" />
              <span>All-risk (Thu)</span>
            </button>
            <button
              type="button"
              onClick={onSimulateLoading}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Skeleton load</span>
            </button>
            <button
              type="button"
              onClick={onSimulateError}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-[#FF5500]" aria-hidden="true" />
              <span>Sync error</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onToggleOffline}
            className={`mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
              isOffline
                ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'border-[var(--border-subtle)] bg-[var(--surface-secondary)] text-[var(--text-primary)]'
            }`}
          >
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isOffline ? 'Disable Offline Banner' : 'Simulate Offline Banner'}</span>
          </button>
        </div>

        <p className="mt-6 text-center text-[11px] text-[var(--text-muted)]">
          Unofficial student concept for Digiicampus, not affiliated with Digii.
        </p>
      </div>
    </div>
  );
}
