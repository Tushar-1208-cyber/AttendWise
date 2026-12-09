import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { AttendanceRing } from '../components/AttendanceRing';
import { StatusChip } from '../components/StatusChip';
import { SubjectIcon } from '../components/SubjectIcon';
import {
  calculateDayByDayImpact,
  calculateLeaveImpact,
  parseIsoDate,
} from '../lib/attendance';
import { CALENDAR_EVENTS_DEC_2026, WEEKLY_TIMETABLE } from '../data/mockData';
import { Subject } from '../types/attendance';

interface ImpactPreviewScreenProps {
  subjects: Subject[];
  selectedDates: string[];
  onAdjustDates: () => void;
  onGetRecoveryPlan: () => void;
  onProceedToRequest: () => void;
}

export function ImpactPreviewScreen({
  subjects,
  selectedDates,
  onAdjustDates,
  onGetRecoveryPlan,
  onProceedToRequest,
}: ImpactPreviewScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<'subject' | 'day'>('subject');

  const impacts = useMemo(
    () =>
      calculateLeaveImpact(
        subjects,
        selectedDates,
        WEEKLY_TIMETABLE,
        CALENDAR_EVENTS_DEC_2026
      ),
    [subjects, selectedDates]
  );

  const dayImpacts = useMemo(
    () =>
      calculateDayByDayImpact(
        subjects,
        selectedDates,
        WEEKLY_TIMETABLE,
        CALENDAR_EVENTS_DEC_2026
      ),
    [subjects, selectedDates]
  );

  const atRiskCount = impacts.filter((i) => i.isAtRiskAfter).length;
  const allSafe = impacts.length > 0 && atRiskCount === 0;
  const everythingAtRisk = impacts.length > 0 && atRiskCount === impacts.length;

  const mostExpensiveDate = useMemo(() => {
    if (dayImpacts.length === 0) return null;
    return [...dayImpacts].sort((a, b) => {
      if (b.subjectsAtRiskCount !== a.subjectsAtRiskCount) {
        return b.subjectsAtRiskCount - a.subjectsAtRiskCount;
      }
      return b.totalDropScore - a.totalDropScore;
    })[0].date;
  }, [dayImpacts]);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-28">
        {/* Header */}
        <div className="mb-3 flex items-center gap-2">
          <button
            type="button"
            onClick={onAdjustDates}
            aria-label="Back to calendar"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] text-[var(--text-primary)] active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[var(--heading-brand)]">
              Impact Preview
            </h1>
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              {selectedDates.length} {selectedDates.length === 1 ? 'day' : 'days'} simulated •{' '}
              {impacts.length} {impacts.length === 1 ? 'subject' : 'subjects'} affected
            </p>
          </div>
        </div>

        {/* Overall Impact Summary Banner */}
        {allSafe ? (
          <div className="mb-4 flex items-start gap-3 rounded-2xl border border-[#00D647]/40 bg-[var(--status-safe-bg)] p-3.5">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-safe-text)]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-bold text-[var(--status-safe-text)]">
                All clear! Every subject stays ≥ 75%
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Taking these {selectedDates.length === 1 ? 'date' : 'dates'} off won’t push any
                subject below the attendance limit.
              </p>
            </div>
          </div>
        ) : everythingAtRisk ? (
          <div className="mb-4 flex items-start gap-3 rounded-2xl border border-[var(--color-digii-red)]/40 bg-[var(--status-risk-bg)] p-3.5">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-risk-text)]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-bold text-[var(--status-risk-text)]">
                All {atRiskCount} affected subjects drop below 75%
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                This leave is too heavy right now. Check the recovery plan or trim a day.
              </p>
            </div>
          </div>
        ) : (
          <div className="mb-4 flex items-start gap-3 rounded-2xl border border-[var(--color-digii-red)]/30 bg-[var(--status-risk-bg)] p-3.5">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-risk-text)]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-bold text-[var(--status-risk-text)]">
                {atRiskCount} {atRiskCount === 1 ? 'subject drops' : 'subjects drop'} below 75%
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Pinned at-risk subjects first so you can decide before skipping.
              </p>
            </div>
          </div>
        )}

        {/* Segmented Toggle: By subject / Day by day */}
        <div
          role="tablist"
          aria-label="Impact view mode"
          className="mb-4 grid grid-cols-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'subject'}
            onClick={() => setViewMode('subject')}
            className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
              viewMode === 'subject'
                ? 'bg-[var(--color-digii-royal)] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            By subject
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'day'}
            onClick={() => setViewMode('day')}
            className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
              viewMode === 'day'
                ? 'bg-[var(--color-digii-royal)] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Day by day
          </button>
        </div>

        {/* View 1: By Subject */}
        {viewMode === 'subject' ? (
          <div className="space-y-3">
            {impacts.map((item, idx) => {
              const afterColor =
                item.afterStatus === 'safe'
                  ? '#00D647'
                  : item.afterStatus === 'watch'
                    ? '#FFBC00'
                    : '#FF0000';

              return (
                <motion.div
                  key={item.subject.id}
                  initial={shouldReduceMotion ? {} : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: shouldReduceMotion ? 0 : idx * 0.04 }}
                  className={`rounded-2xl border p-3.5 shadow-sm ${
                    item.isAtRiskAfter
                      ? 'border-[var(--color-digii-red)]/40 bg-[var(--surface-primary)] ring-1 ring-[var(--color-digii-red)]/15'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-primary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <SubjectIcon
                        subjectId={item.subject.id}
                        colorHex={item.subject.colorHex}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[var(--text-primary)]">
                          {item.subject.shortName}
                        </h3>
                        <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          Misses {item.missedCount} {item.missedCount === 1 ? 'class' : 'classes'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-[var(--status-risk-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--status-risk-text)] tabular-nums">
                        {item.deltaPct.toFixed(1)}%
                      </span>
                      <StatusChip status={item.afterStatus} />
                    </div>
                  </div>

                  {/* BEFORE -> AFTER Rings */}
                  <div className="mt-3 flex items-center justify-between rounded-xl bg-[var(--surface-secondary)] px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <AttendanceRing
                        percentage={item.beforePct}
                        color={item.subject.colorHex}
                        size={46}
                        strokeWidth={4.5}
                        decimals={0}
                        textClassName="text-[11px] font-bold text-[var(--text-primary)]"
                        srLabel={`${item.subject.shortName} before ${Math.round(item.beforePct)} percent`}
                      />
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                          Before
                        </p>
                        <p className="text-xs font-bold text-[var(--text-primary)] tabular-nums">
                          {item.beforePct.toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />

                    <div className="flex items-center gap-2">
                      <AttendanceRing
                        percentage={item.afterPct}
                        color={afterColor}
                        size={46}
                        strokeWidth={4.5}
                        decimals={0}
                        textClassName="text-[11px] font-bold text-[var(--text-primary)]"
                        srLabel={`${item.subject.shortName} after ${Math.round(item.afterPct)} percent, ${item.afterStatus}`}
                      />
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                          After
                        </p>
                        <p
                          className={`text-xs font-extrabold tabular-nums ${
                            item.isAtRiskAfter
                              ? 'text-[var(--status-risk-text)]'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {item.afterPct.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>

                  <p
                    className={`mt-2 text-xs font-semibold ${
                      item.isAtRiskAfter
                        ? 'text-[var(--status-risk-text)]'
                        : item.afterStatus === 'watch'
                          ? 'text-[var(--status-watch-text)]'
                          : 'text-[var(--status-safe-text)]'
                    }`}
                  >
                    {item.plainLabel}
                  </p>
                </motion.div>
              );
            })}
          </div>
        ) : (
          /* View 2: Day by Day */
          <div className="space-y-3">
            {dayImpacts.map((day) => {
              const isMostExpensive = day.date === mostExpensiveDate && dayImpacts.length > 1;
              const dateLabel = parseIsoDate(day.date).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
              });

              return (
                <div
                  key={day.date}
                  className={`rounded-2xl border p-3.5 shadow-sm ${
                    isMostExpensive
                      ? 'border-[var(--color-digii-orange)]/50 bg-[var(--surface-primary)] ring-1 ring-[var(--color-digii-orange)]/20'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-primary)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[var(--text-primary)]">{dateLabel}</h3>
                      <p className="text-xs text-[var(--text-muted)] tabular-nums">
                        {day.missedSlots.length} classes •{' '}
                        {day.subjectsAtRiskCount > 0
                          ? `${day.subjectsAtRiskCount} drop below 75%`
                          : 'No subject drops below 75%'}
                      </p>
                    </div>
                    {isMostExpensive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FF5500]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#B83D00] dark:text-[#FF945E]">
                        <Flame className="h-3 w-3" aria-hidden="true" />
                        Most expensive
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {day.missedSlots.map(({ slot, subject }) => (
                      <span
                        key={slot.id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: subject.colorHex }}
                          aria-hidden="true"
                        />
                        {subject.shortName}
                      </span>
                    ))}
                  </div>
                </div>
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
            onClick={onAdjustDates}
            className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] active:scale-95 transition-transform"
          >
            Adjust dates
          </button>
          {allSafe ? (
            <button
              type="button"
              onClick={onProceedToRequest}
              className="inline-flex min-h-[44px] flex-[1.5] items-center justify-center gap-1.5 rounded-xl bg-[var(--color-digii-red)] px-4 py-2 text-xs font-bold text-white shadow-md shadow-red-500/20 active:scale-95 transition-transform"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Request leave</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onGetRecoveryPlan}
              className="inline-flex min-h-[44px] flex-[1.5] items-center justify-center gap-1.5 rounded-xl bg-[var(--color-digii-red)] px-4 py-2 text-xs font-bold text-white shadow-md shadow-red-500/20 active:scale-95 transition-transform"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Get recovery plan</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
