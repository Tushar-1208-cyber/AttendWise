import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Flag,
  RefreshCw,
  X,
} from 'lucide-react';
import { AttendanceRing, CountUpNumber } from '../components/AttendanceRing';
import { StatusChip } from '../components/StatusChip';
import { SubjectIcon } from '../components/SubjectIcon';
import { OnboardingTooltip } from './SplashOverlay';
import {
  calculateOverallAttendance,
  calculatePercentage,
  getAttendanceStatus,
  parseIsoDate,
} from '../lib/attendance';
import { STUDENT_PROFILE } from '../data/mockData';
import { EntryType, Subject } from '../types/attendance';

interface HomeScreenProps {
  subjects: Subject[];
  isLoading: boolean;
  hasError: boolean;
  onRetry: () => void;
  onPlanLeave: () => void;
  showTooltip: boolean;
  onDismissTooltip: () => void;
}

const ENTRY_BADGE: Record<EntryType, { bg: string; text: string }> = {
  Present: { bg: 'var(--status-safe-bg)', text: 'var(--status-safe-text)' },
  Absent: { bg: 'var(--status-risk-bg)', text: 'var(--status-risk-text)' },
  Medical: { bg: 'var(--status-watch-bg)', text: 'var(--status-watch-text)' },
  OD: { bg: 'rgba(0, 152, 255, 0.14)', text: '#0062A8' },
};

export function HomeScreen({
  subjects,
  isLoading,
  hasError,
  onRetry,
  onPlanLeave,
  showTooltip,
  onDismissTooltip,
}: HomeScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeSubject, setActiveSubject] = useState<Subject | null>(null);
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>({});

  const overall = calculateOverallAttendance(subjects);

  const handleReportEntry = (entryId: string) => {
    setReportedIds((prev) => ({ ...prev, [entryId]: true }));
  };

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {/* Scrollable Main Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-24">
        {/* Header */}
        <header className="mb-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-[var(--heading-brand)]">
                AttendWise
              </span>
              <span className="rounded-md bg-[var(--surface-primary)] border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                Digiicampus
              </span>
            </div>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Hi, {STUDENT_PROFILE.firstName}
            </h1>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {STUDENT_PROFILE.semester} • {STUDENT_PROFILE.program}
            </p>
          </div>
          <AttendanceRing
            percentage={overall.pct}
            color={
              overall.status === 'safe'
                ? '#00D647'
                : overall.status === 'watch'
                  ? '#FFBC00'
                  : '#FF0000'
            }
            size={68}
            strokeWidth={6}
            decimals={1}
            animateCount
            textClassName="text-xs font-extrabold text-[var(--text-primary)]"
            srLabel={`Overall attendance ${Math.round(overall.pct)} percent, ${overall.status}`}
          />
        </header>

        <OnboardingTooltip visible={showTooltip} onDismiss={onDismissTooltip} />

        {/* Error State */}
        {hasError ? (
          <div className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--status-risk-bg)] text-[var(--status-risk-text)]">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Couldn’t load attendance
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Digiicampus sync timed out. Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--color-digii-red)] px-4 py-2 text-sm font-bold text-white active:scale-95 transition-transform"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry sync</span>
            </button>
          </div>
        ) : isLoading ? (
          /* Skeleton Loading State */
          <div className="space-y-3" aria-busy="true" aria-label="Loading subjects">
            <div className="h-16 animate-pulse rounded-2xl bg-[var(--surface-primary)]" />
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-4"
              />
            ))}
          </div>
        ) : (
          <>
            {/* Overall Summary Strip */}
            <div className="mb-4 flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] px-4 py-3 shadow-sm">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Overall Attendance
                </p>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <CountUpNumber
                    value={overall.pct}
                    decimals={1}
                    className="text-2xl font-extrabold text-[var(--text-primary)]"
                  />
                  <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                    {overall.attended}/{overall.total} classes
                  </span>
                </div>
              </div>
              <StatusChip status={overall.status} size="md" />
            </div>

            {/* Subject Cards */}
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Subjects ({subjects.length})
              </h2>
              <span className="text-[11px] text-[var(--text-muted)]">75% minimum</span>
            </div>

            <div className="space-y-3">
              {subjects.map((subject, idx) => {
                const pct = calculatePercentage(subject.attended, subject.total);
                const status = getAttendanceStatus(pct);
                const barWidth = Math.min(100, Math.max(0, pct));

                return (
                  <motion.button
                    key={subject.id}
                    type="button"
                    onClick={() => setActiveSubject(subject)}
                    initial={shouldReduceMotion ? {} : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: shouldReduceMotion ? 0 : idx * 0.04, duration: 0.25 }}
                    className="w-full text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-3.5 shadow-sm hover:border-gray-300 dark:hover:border-slate-600 active:scale-[0.99] transition-all"
                    aria-label={`${subject.shortName} ${Math.round(pct)} percent, ${status}. Tap for date-wise history.`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3 min-w-0">
                        <SubjectIcon subjectId={subject.id} colorHex={subject.colorHex} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="truncate text-sm font-bold text-[var(--text-primary)]">
                              {subject.name}
                            </h3>
                          </div>
                          <p className="truncate text-xs text-[var(--text-muted)]">
                            {subject.faculty}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-lg font-extrabold text-[var(--text-primary)] tabular-nums">
                          {pct.toFixed(1)}%
                        </span>
                        <p className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
                          {subject.attended}/{subject.total}
                        </p>
                      </div>
                    </div>

                    {/* Progress bar with 75% threshold marker */}
                    <div className="relative mt-3 h-2 w-full rounded-full bg-gray-100 dark:bg-slate-800 overflow-visible">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${barWidth}%`,
                          backgroundColor: subject.colorHex,
                        }}
                      />
                      {/* 75% threshold line */}
                      <div
                        className="absolute -top-1 bottom-[-4px] w-[2px] bg-gray-900/70 dark:bg-white/80 rounded-full"
                        style={{ left: '75%' }}
                        title="75% minimum threshold"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <StatusChip status={status} />
                      <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                        <span>{subject.updatedLabel}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </>
        )}

        <p className="mt-6 text-center text-[11px] text-[var(--text-muted)]">
          Unofficial student concept for Digiicampus, not affiliated with Digii.
        </p>
      </div>

      {/* Sticky Primary CTA above Bottom Nav */}
      {!hasError && !isLoading && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 px-4">
          <button
            type="button"
            onClick={onPlanLeave}
            className="pointer-events-auto flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--color-digii-red)] px-5 py-3 text-base font-bold text-white shadow-lg shadow-red-500/25 hover:brightness-95 active:scale-[0.98] transition-all"
          >
            <CalendarPlus className="h-5 w-5" aria-hidden="true" />
            <span>Plan a leave</span>
          </button>
        </div>
      )}

      {/* Subject Date-wise History Bottom Sheet */}
      <AnimatePresence>
        {activeSubject && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveSubject(null)}
              className="absolute inset-0 z-30 bg-black/45 backdrop-blur-[1px]"
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="sheet-subject-title"
              initial={shouldReduceMotion ? { opacity: 1 } : { y: '100%' }}
              animate={{ y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="absolute inset-x-0 bottom-0 z-40 max-h-[78%] flex flex-col rounded-t-3xl bg-[var(--surface-primary)] border-t border-[var(--border-subtle)] shadow-2xl"
            >
              <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-gray-300 dark:bg-slate-600" />
              <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <SubjectIcon subjectId={activeSubject.id} colorHex={activeSubject.colorHex} />
                  <div className="min-w-0">
                    <h2
                      id="sheet-subject-title"
                      className="truncate text-base font-bold text-[var(--text-primary)]"
                    >
                      {activeSubject.name}
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      {activeSubject.code} • {activeSubject.attended}/{activeSubject.total} classes
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSubject(null)}
                  aria-label="Close history sheet"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--surface-secondary)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-3 space-y-2.5">
                {activeSubject.history.map((entry) => {
                  const badge = ENTRY_BADGE[entry.type];
                  const isReported = reportedIds[entry.id];
                  const dateLabel = parseIsoDate(entry.date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  });

                  return (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[var(--text-primary)]">
                            {dateLabel}
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                            {entry.slotTime}
                          </span>
                        </div>
                        <p className="truncate text-xs text-[var(--text-secondary)] mt-0.5">
                          {entry.topic}
                        </p>
                        <div className="mt-1.5">
                          {isReported ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--status-safe-text)]">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Correction flagged for faculty
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleReportEntry(entry.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-digii-red-tint)] dark:text-[#FF8585] hover:underline"
                            >
                              <Flag className="h-3 w-3" aria-hidden="true" />
                              Report wrong entry
                            </button>
                          )}
                        </div>
                      </div>
                      <span
                        className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold"
                        style={{ backgroundColor: badge.bg, color: badge.text }}
                      >
                        {entry.type}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
