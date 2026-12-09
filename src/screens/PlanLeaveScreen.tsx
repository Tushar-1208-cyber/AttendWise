import React, { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calendar, Clock, MapPin, RotateCcw } from 'lucide-react';
import {
  expandDateRange,
  getClassesForDate,
  getDateDisabledReason,
  parseIsoDate,
  toIsoDate,
} from '../lib/attendance';
import {
  CALENDAR_EVENTS_DEC_2026,
  REFERENCE_TODAY_ISO,
  WEEKLY_TIMETABLE,
} from '../data/mockData';
import { Subject } from '../types/attendance';

interface PlanLeaveScreenProps {
  subjects: Subject[];
  selectedDates: string[];
  onChangeDates: (dates: string[]) => void;
  onSeeImpact: () => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// December 2026 starts on Tuesday (Dec 1 = Tue -> Mon-based offset = 1)
function getDecember2026Days(): Array<{ iso: string; dayNum: number } | null> {
  const cells: Array<{ iso: string; dayNum: number } | null> = [null]; // Monday blank
  for (let d = 1; d <= 31; d++) {
    const date = new Date(2026, 11, d, 12, 0, 0, 0);
    cells.push({ iso: toIsoDate(date), dayNum: d });
  }
  return cells;
}

export function PlanLeaveScreen({
  subjects,
  selectedDates,
  onChangeDates,
  onSeeImpact,
}: PlanLeaveScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const [rangeMode, setRangeMode] = useState(false);
  const [rangeAnchor, setRangeAnchor] = useState<string | null>(null);
  const longPressTimer = useRef<number | null>(null);
  const longPressTriggered = useRef(false);

  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const cells = useMemo(() => getDecember2026Days(), []);

  const handleDateClick = (iso: string) => {
    if (longPressTriggered.current) {
      longPressTriggered.current = false;
      return;
    }
    const disabled = getDateDisabledReason(iso, CALENDAR_EVENTS_DEC_2026);
    if (disabled.disabled) return;

    if (rangeMode) {
      if (!rangeAnchor) {
        setRangeAnchor(iso);
        onChangeDates([iso]);
      } else {
        const expanded = expandDateRange(rangeAnchor, iso, CALENDAR_EVENTS_DEC_2026);
        onChangeDates(expanded);
        setRangeAnchor(null);
      }
      return;
    }

    if (selectedDates.includes(iso)) {
      onChangeDates(selectedDates.filter((d) => d !== iso));
    } else {
      onChangeDates([...selectedDates, iso].sort());
    }
  };

  const handlePointerDown = (iso: string) => {
    const disabled = getDateDisabledReason(iso, CALENDAR_EVENTS_DEC_2026);
    if (disabled.disabled) return;
    longPressTriggered.current = false;
    longPressTimer.current = window.setTimeout(() => {
      longPressTriggered.current = true;
      setRangeMode(true);
      setRangeAnchor(iso);
      onChangeDates([iso]);
    }, 450);
  };

  const handlePointerUpOrLeave = () => {
    if (longPressTimer.current !== null) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handleCalendarKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIso: string) => {
    const stepMap: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const delta = stepMap[e.key];
    if (!delta) return;
    e.preventDefault();
    const nextDate = parseIsoDate(currentIso);
    nextDate.setDate(nextDate.getDate() + delta);
    if (nextDate.getMonth() === 11 && nextDate.getFullYear() === 2026) {
      const nextIso = toIsoDate(nextDate);
      const nextBtn = document.querySelector<HTMLButtonElement>(
        `button[data-cal-iso="${nextIso}"]`
      );
      nextBtn?.focus();
    }
  };

  const groupedClasses = useMemo(() => {
    return [...selectedDates].sort().map((iso) => {
      const slots = getClassesForDate(iso, WEEKLY_TIMETABLE, CALENDAR_EVENTS_DEC_2026);
      return {
        iso,
        label: parseIsoDate(iso).toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }),
        slots,
      };
    });
  }, [selectedDates]);

  const totalMissedClasses = groupedClasses.reduce((sum, g) => sum + g.slots.length, 0);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-28">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[var(--heading-brand)]">
              Plan a leave
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Tap dates or toggle range • Weekends & holidays locked
            </p>
          </div>
          {selectedDates.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onChangeDates([]);
                setRangeAnchor(null);
              }}
              aria-label="Clear selected dates"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-primary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>

        {/* Month & Range Toggle Bar */}
        <div className="mb-3 flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[var(--color-digii-royal)] dark:text-[#7AA6FF]" aria-hidden="true" />
            <span className="text-sm font-bold text-[var(--text-primary)]">December 2026</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={rangeMode}
            onClick={() => {
              setRangeMode((r) => !r);
              setRangeAnchor(null);
            }}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              rangeMode
                ? 'bg-[var(--color-digii-red)] text-white'
                : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)]'
            }`}
          >
            <span>{rangeMode ? (rangeAnchor ? 'Tap end date' : 'Range: ON') : 'Select range'}</span>
          </button>
        </div>

        {/* Calendar Grid */}
        <div
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-3 shadow-sm"
          role="grid"
          aria-label="December 2026 calendar"
        >
          <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)] py-1"
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, index) => {
              if (!cell) {
                return <div key={`empty-${index}`} className="h-11" />;
              }
              const { iso, dayNum } = cell;
              const disabledInfo = getDateDisabledReason(iso, CALENDAR_EVENTS_DEC_2026);
              const isSelected = selectedDates.includes(iso);
              const isToday = iso === REFERENCE_TODAY_ISO;
              const slots = disabledInfo.disabled
                ? []
                : getClassesForDate(iso, WEEKLY_TIMETABLE, CALENDAR_EVENTS_DEC_2026);

              return (
                <motion.button
                  key={iso}
                  type="button"
                  data-cal-iso={iso}
                  disabled={disabledInfo.disabled}
                  onClick={() => handleDateClick(iso)}
                  onPointerDown={() => handlePointerDown(iso)}
                  onPointerUp={handlePointerUpOrLeave}
                  onPointerLeave={handlePointerUpOrLeave}
                  onKeyDown={(e) => handleCalendarKeyDown(e, iso)}
                  whileTap={!disabledInfo.disabled && !shouldReduceMotion ? { scale: 0.9 } : undefined}
                  aria-pressed={isSelected}
                  aria-label={`${parseIsoDate(iso).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}${disabledInfo.disabled ? `, ${disabledInfo.label}, unavailable` : `, ${slots.length} classes`}${isSelected ? ', selected' : ''}`}
                  className={`relative flex h-11 flex-col items-center justify-center rounded-xl text-xs font-bold tabular-nums transition-colors ${
                    disabledInfo.disabled
                      ? 'cursor-not-allowed bg-[var(--surface-secondary)]/60 text-[var(--text-muted)]/50'
                      : isSelected
                        ? 'bg-[var(--color-digii-red)] text-white shadow-sm'
                        : 'text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]'
                  } ${isToday && !isSelected ? 'ring-1 ring-[var(--color-digii-royal)] dark:ring-[#7AA6FF]' : ''}`}
                >
                  <span>{dayNum}</span>
                  {/* Subject dots or Holiday/Exam label */}
                  {disabledInfo.kind === 'holiday' || disabledInfo.kind === 'exam' ? (
                    <span
                      className={`mt-0.5 max-w-[38px] truncate text-[8px] font-bold uppercase ${
                        disabledInfo.kind === 'exam'
                          ? 'text-[#B83D00] dark:text-[#FF945E]'
                          : 'text-[var(--color-digii-royal)] dark:text-[#7AA6FF]'
                      }`}
                    >
                      {disabledInfo.kind === 'exam' ? 'Exam' : 'Holiday'}
                    </span>
                  ) : (
                    !disabledInfo.disabled && (
                      <div className="mt-0.5 flex items-center gap-0.5" aria-hidden="true">
                        {slots.slice(0, 3).map((s) => {
                          const subj = subjectMap.get(s.subjectId);
                          return (
                            <span
                              key={s.id}
                              className="h-1 w-1 rounded-full"
                              style={{
                                backgroundColor: isSelected ? '#FFFFFF' : subj?.colorHex ?? '#9CA3AF',
                              }}
                            />
                          );
                        })}
                      </div>
                    )
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Calendar Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[var(--color-digii-red)]" /> Selected
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[var(--color-digii-royal)]" /> Dec 16, 25 Holiday
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[var(--color-digii-orange)]" /> Dec 21–22 Exam
            </span>
          </div>
        </div>

        {/* Classes you'll miss */}
        <section className="mt-4" aria-live="polite">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Classes you’ll miss
          </h2>

          {selectedDates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-primary)] p-5 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No leave dates selected yet
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Tap any working day on the calendar to preview the classes you’ll miss.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {groupedClasses.map((group) => (
                <div
                  key={group.iso}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-3.5"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--heading-brand)]">
                      {group.label}
                    </span>
                    <span className="text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                      {group.slots.length} {group.slots.length === 1 ? 'class' : 'classes'}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {group.slots.map((slot) => {
                      const subj = subjectMap.get(slot.subjectId);
                      if (!subj) return null;
                      return (
                        <div
                          key={slot.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-secondary)] px-3 py-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: subj.colorHex }}
                              aria-hidden="true"
                            />
                            <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                              {subj.shortName}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0 text-[11px] text-[var(--text-muted)] tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {slot.startTime}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                              {slot.room}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Sticky Summary Bar */}
      <div className="absolute inset-x-0 bottom-2 z-10 px-4">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)]/95 backdrop-blur-md px-4 py-2.5 shadow-lg">
          <div>
            <p className="text-xs font-bold text-[var(--text-primary)] tabular-nums">
              {selectedDates.length} {selectedDates.length === 1 ? 'day' : 'days'},{' '}
              {totalMissedClasses} {totalMissedClasses === 1 ? 'class' : 'classes'}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {selectedDates.length === 0 ? 'Pick dates to simulate' : 'Ready to check impact'}
            </p>
          </div>
          <button
            type="button"
            disabled={selectedDates.length === 0}
            onClick={onSeeImpact}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
              selectedDates.length === 0
                ? 'cursor-not-allowed bg-gray-200 text-gray-500 dark:bg-slate-800 dark:text-slate-500'
                : 'bg-[var(--color-digii-red)] text-white shadow-md shadow-red-500/20 active:scale-95'
            }`}
          >
            <span>See impact</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
