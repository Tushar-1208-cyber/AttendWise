import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Send,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { SubjectIcon } from '../components/SubjectIcon';
import {
  findSmartAlternative,
  generateRecoveryPlans,
  parseIsoDate,
} from '../lib/attendance';
import {
  CALENDAR_EVENTS_DEC_2026,
  REFERENCE_TODAY_ISO,
  WEEKLY_TIMETABLE,
} from '../data/mockData';
import { Subject } from '../types/attendance';

interface RecoveryPlanScreenProps {
  subjects: Subject[];
  selectedDates: string[];
  onBack: () => void;
  onApplyAlternative: (dates: string[]) => void;
  onContinueToRequest: () => void;
}

export function RecoveryPlanScreen({
  subjects,
  selectedDates,
  onBack,
  onApplyAlternative,
  onContinueToRequest,
}: RecoveryPlanScreenProps) {
  const shouldReduceMotion = useReducedMotion();

  const plans = useMemo(
    () =>
      generateRecoveryPlans(
        subjects,
        selectedDates,
        WEEKLY_TIMETABLE,
        CALENDAR_EVENTS_DEC_2026,
        REFERENCE_TODAY_ISO
      ),
    [subjects, selectedDates]
  );

  const smartAlt = useMemo(
    () =>
      findSmartAlternative(
        subjects,
        selectedDates,
        WEEKLY_TIMETABLE,
        CALENDAR_EVENTS_DEC_2026
      ),
    [subjects, selectedDates]
  );

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-28">
        {/* Header */}
        <div className="mb-4 flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to impact preview"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] text-[var(--text-primary)] active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[var(--heading-brand)]">
              Recovery Plan
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              How to bounce back to 75% after this leave
            </p>
          </div>
        </div>

        {/* Smart Alternative Card */}
        {smartAlt && (
          <motion.div
            initial={shouldReduceMotion ? {} : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 rounded-2xl border border-[#00D647]/40 bg-[var(--status-safe-bg)] p-4 shadow-sm"
          >
            <div className="flex items-start gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#00D647]/20 text-[var(--status-safe-text)]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--status-safe-text)]">
                  Smart alternative
                </span>
                <h2 className="mt-0.5 text-sm font-extrabold text-[var(--text-primary)]">
                  {smartAlt.label}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {smartAlt.reason} ({smartAlt.missedClassesCount} classes missed).
                </p>
                <button
                  type="button"
                  onClick={() => onApplyAlternative(smartAlt.dates)}
                  className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#006B24] px-3.5 py-2 text-xs font-bold text-white hover:brightness-110 active:scale-95 transition-all"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Use this plan</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Per-Subject Recovery Cards */}
        {plans.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-6 text-center">
            <CheckCircle2
              className="mx-auto mb-2 h-8 w-8 text-[var(--status-safe-text)]"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              No recovery needed
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              All affected subjects remain at or above 75%.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Subjects to recover ({plans.length})
            </h2>

            {plans.map((plan, idx) => {
              const recoveryLabel = plan.recoveryDate
                ? parseIsoDate(plan.recoveryDate).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })
                : 'End of term';

              return (
                <motion.div
                  key={plan.subject.id}
                  initial={shouldReduceMotion ? {} : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: shouldReduceMotion ? 0 : idx * 0.05 }}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <SubjectIcon
                        subjectId={plan.subject.id}
                        colorHex={plan.subject.colorHex}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[var(--text-primary)]">
                          {plan.subject.name}
                        </h3>
                        <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          Drops to {plan.projectedPct.toFixed(1)}% ({plan.projectedAttended}/
                          {plan.projectedTotal})
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-[var(--status-watch-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--status-watch-text)] tabular-nums">
                      +{plan.classesNeeded} {plan.classesNeeded === 1 ? 'class' : 'classes'}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2 rounded-xl bg-[var(--surface-secondary)] px-3 py-2.5">
                    <TrendingUp
                      className="h-4 w-4 shrink-0 text-[var(--color-digii-royal)] dark:text-[#7AA6FF]"
                      aria-hidden="true"
                    />
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Attend the next{' '}
                      <span className="font-extrabold text-[var(--color-digii-royal)] dark:text-[#7AA6FF] tabular-nums">
                        {plan.classesNeeded}
                      </span>{' '}
                      {plan.classesNeeded === 1 ? 'class' : 'classes'} in a row to get back to 75%
                    </p>
                  </div>

                  {/* Upcoming class timeline */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-1.5">
                      <span>Upcoming class streak</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                        <CalendarCheck className="h-3.5 w-3.5 text-[var(--status-safe-text)]" aria-hidden="true" />
                        Back to 75% by {recoveryLabel}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {plan.upcomingDates.map((d, i) => (
                        <span
                          key={`${d}-${i}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-2 py-1 text-[11px] font-semibold text-[var(--text-primary)] tabular-nums"
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: plan.subject.colorHex }}
                            aria-hidden="true"
                          />
                          {parseIsoDate(d).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Sticky Actions */}
      <div className="absolute inset-x-0 bottom-2 z-10 px-4">
        <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)]/95 backdrop-blur-md p-2.5 shadow-lg">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] active:scale-95 transition-transform"
          >
            Adjust dates
          </button>
          <button
            type="button"
            onClick={onContinueToRequest}
            className="inline-flex min-h-[44px] flex-[1.6] items-center justify-center gap-1.5 rounded-xl bg-[var(--color-digii-red)] px-4 py-2 text-xs font-bold text-white shadow-md shadow-red-500/20 active:scale-95 transition-transform"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Continue to request</span>
          </button>
        </div>
      </div>
    </div>
  );
}
