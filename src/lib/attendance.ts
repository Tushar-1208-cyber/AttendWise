import {
  AttendanceStatus,
  CalendarEvent,
  DayImpact,
  RecoveryPlanItem,
  SmartAlternative,
  Subject,
  SubjectImpact,
  TimetableSlot,
} from '../types/attendance';

export const ATTENDANCE_THRESHOLD = 75;
export const SAFE_THRESHOLD = 80;

/**
 * Computes attendance percentage (0-100). Returns 100 if total is 0.
 */
export function calculatePercentage(attended: number, total: number): number {
  if (total <= 0) return 100;
  return (attended / total) * 100;
}

/**
 * Classifies attendance percentage into Safe (>=80%), Watch (75-79.99%), or Risk (<75%).
 */
export function getAttendanceStatus(pct: number): AttendanceStatus {
  if (pct >= SAFE_THRESHOLD) return 'safe';
  if (pct >= ATTENDANCE_THRESHOLD) return 'watch';
  return 'risk';
}

/**
 * Computes overall attendance across all subjects.
 */
export function calculateOverallAttendance(subjects: Subject[]): {
  attended: number;
  total: number;
  pct: number;
  status: AttendanceStatus;
} {
  const attended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const total = subjects.reduce((sum, s) => sum + s.total, 0);
  const pct = calculatePercentage(attended, total);
  return {
    attended,
    total,
    pct,
    status: getAttendanceStatus(pct),
  };
}

/**
 * Parses a YYYY-MM-DD string into a local Date (noon to avoid DST edge cases).
 */
export function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

/**
 * Formats a Date into YYYY-MM-DD.
 */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Checks whether a date is disabled (weekend, holiday, or exam day).
 */
export function getDateDisabledReason(
  isoDate: string,
  calendarEvents: CalendarEvent[]
): { disabled: boolean; label?: string; kind?: 'weekend' | 'holiday' | 'exam' } {
  const date = parseIsoDate(isoDate);
  const day = date.getDay(); // 0 Sun, 6 Sat
  if (day === 0 || day === 6) {
    return { disabled: true, label: day === 0 ? 'Sunday' : 'Saturday', kind: 'weekend' };
  }
  const event = calendarEvents.find((e) => e.date === isoDate);
  if (event) {
    return { disabled: true, label: event.label, kind: event.kind };
  }
  return { disabled: false };
}

/**
 * Returns scheduled timetable slots for a given ISO date (empty if weekend/holiday/exam).
 */
export function getClassesForDate(
  isoDate: string,
  timetable: TimetableSlot[],
  calendarEvents: CalendarEvent[]
): TimetableSlot[] {
  const check = getDateDisabledReason(isoDate, calendarEvents);
  if (check.disabled) return [];
  const dayOfWeek = parseIsoDate(isoDate).getDay() as 1 | 2 | 3 | 4 | 5;
  return timetable
    .filter((slot) => slot.dayOfWeek === dayOfWeek)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

/**
 * Computes per-subject impact of missing all classes on `selectedDates`.
 * Each missed class increases total by 1 while attended stays unchanged.
 * Subjects falling below 75% are pinned to the top.
 */
export function calculateLeaveImpact(
  subjects: Subject[],
  selectedDates: string[],
  timetable: TimetableSlot[],
  calendarEvents: CalendarEvent[]
): SubjectImpact[] {
  const missedCountBySubject = new Map<string, number>();

  for (const date of selectedDates) {
    const slots = getClassesForDate(date, timetable, calendarEvents);
    for (const slot of slots) {
      missedCountBySubject.set(
        slot.subjectId,
        (missedCountBySubject.get(slot.subjectId) ?? 0) + 1
      );
    }
  }

  const impacts: SubjectImpact[] = [];

  for (const subject of subjects) {
    const missedCount = missedCountBySubject.get(subject.id) ?? 0;
    if (missedCount === 0) continue;

    const beforePct = calculatePercentage(subject.attended, subject.total);
    const afterPct = calculatePercentage(subject.attended, subject.total + missedCount);
    const deltaPct = afterPct - beforePct;
    const beforeStatus = getAttendanceStatus(beforePct);
    const afterStatus = getAttendanceStatus(afterPct);
    const isAtRiskAfter = afterPct < ATTENDANCE_THRESHOLD;

    let plainLabel = 'Safe';
    if (isAtRiskAfter) {
      plainLabel = 'Drops below 75%';
    } else if (afterPct < 77) {
      plainLabel = 'Just above the limit';
    } else if (afterStatus === 'watch') {
      plainLabel = 'Watch closely';
    }

    impacts.push({
      subject,
      beforePct,
      afterPct,
      deltaPct,
      missedCount,
      beforeStatus,
      afterStatus,
      plainLabel,
      isAtRiskAfter,
    });
  }

  // Pin at-risk subjects to top, then sort by lowest afterPct
  return impacts.sort((a, b) => {
    if (a.isAtRiskAfter !== b.isAtRiskAfter) {
      return a.isAtRiskAfter ? -1 : 1;
    }
    return a.afterPct - b.afterPct;
  });
}

/**
 * Computes day-by-day impact so students can see which single day is most expensive.
 */
export function calculateDayByDayImpact(
  subjects: Subject[],
  selectedDates: string[],
  timetable: TimetableSlot[],
  calendarEvents: CalendarEvent[]
): DayImpact[] {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const sortedDates = [...selectedDates].sort();

  return sortedDates.map((date) => {
    const slots = getClassesForDate(date, timetable, calendarEvents);
    const missedSlots = slots
      .map((slot) => {
        const subject = subjectMap.get(slot.subjectId);
        return subject ? { slot, subject } : null;
      })
      .filter((x): x is { slot: TimetableSlot; subject: Subject } => x !== null);

    const singleDayImpacts = calculateLeaveImpact(subjects, [date], timetable, calendarEvents);
    const subjectsAtRiskCount = singleDayImpacts.filter((i) => i.isAtRiskAfter).length;
    const totalDropScore = singleDayImpacts.reduce((sum, i) => sum + Math.abs(i.deltaPct), 0);

    return {
      date,
      missedSlots,
      subjectsAtRiskCount,
      totalDropScore,
    };
  });
}

/**
 * Exact formula: classes needed to reach 75% attendance:
 * x = ceil((0.75 * total - attended) / 0.25)
 * Returns 0 if already >= 75%.
 */
export function calculateClassesToRecover(attended: number, total: number): number {
  const currentPct = calculatePercentage(attended, total);
  if (currentPct >= ATTENDANCE_THRESHOLD) return 0;
  const needed = Math.ceil((0.75 * total - attended) / 0.25);
  return Math.max(0, needed);
}

/**
 * Generates recovery plans for all subjects that fall below 75% after `selectedDates`.
 * Projects upcoming class dates from the timetable starting the day after the last leave date.
 */
export function generateRecoveryPlans(
  subjects: Subject[],
  selectedDates: string[],
  timetable: TimetableSlot[],
  calendarEvents: CalendarEvent[],
  referenceDateIso: string
): RecoveryPlanItem[] {
  const impacts = calculateLeaveImpact(subjects, selectedDates, timetable, calendarEvents);
  const atRisk = impacts.filter((i) => i.isAtRiskAfter);

  const sortedSelected = [...selectedDates].sort();
  const startSearchFrom =
    sortedSelected.length > 0 ? sortedSelected[sortedSelected.length - 1] : referenceDateIso;

  return atRisk.map((impact) => {
    const projectedAttended = impact.subject.attended;
    const projectedTotal = impact.subject.total + impact.missedCount;
    const classesNeeded = calculateClassesToRecover(projectedAttended, projectedTotal);

    const upcomingDates: string[] = [];
    const cursor = parseIsoDate(startSearchFrom);

    // Search up to 120 days ahead to find the next `classesNeeded` scheduled classes for this subject
    for (let step = 1; step <= 120 && upcomingDates.length < classesNeeded; step++) {
      const next = new Date(cursor);
      next.setDate(cursor.getDate() + step);
      const iso = toIsoDate(next);
      if (selectedDates.includes(iso)) continue;
      const slots = getClassesForDate(iso, timetable, calendarEvents);
      const subjectSlots = slots.filter((s) => s.subjectId === impact.subject.id);
      for (let k = 0; k < subjectSlots.length && upcomingDates.length < classesNeeded; k++) {
        upcomingDates.push(iso);
      }
    }

    return {
      subject: impact.subject,
      projectedAttended,
      projectedTotal,
      projectedPct: impact.afterPct,
      classesNeeded,
      upcomingDates,
      recoveryDate: upcomingDates.length > 0 ? upcomingDates[upcomingDates.length - 1] : null,
    };
  });
}

/**
 * Checks if a given set of dates keeps ALL subjects >= 75%.
 */
export function areAllSubjectsSafeOnDates(
  subjects: Subject[],
  dates: string[],
  timetable: TimetableSlot[],
  calendarEvents: CalendarEvent[]
): boolean {
  const impacts = calculateLeaveImpact(subjects, dates, timetable, calendarEvents);
  return impacts.every((i) => !i.isAtRiskAfter);
}

/**
 * Finds a smart alternative leave plan when `selectedDates` causes at least one subject
 * to drop below 75%.
 * Strategy:
 * 1. Search non-empty subsets of `selectedDates` (largest subset first) that keep all subjects >= 75%.
 * 2. If no subset works (e.g., single risky day), search nearby valid weekdays (+/- 7 days) for a safe single day.
 */
export function findSmartAlternative(
  subjects: Subject[],
  selectedDates: string[],
  timetable: TimetableSlot[],
  calendarEvents: CalendarEvent[]
): SmartAlternative | null {
  if (selectedDates.length === 0) return null;

  const currentImpacts = calculateLeaveImpact(subjects, selectedDates, timetable, calendarEvents);
  const hasRisk = currentImpacts.some((i) => i.isAtRiskAfter);
  if (!hasRisk) return null;

  const sorted = [...selectedDates].sort();

  // Generate all non-empty subsets of `sorted` (up to 10 dates to keep search fast)
  const capped = sorted.slice(0, 10);
  const subsets: string[][] = [];
  const totalSubsets = 1 << capped.length;
  for (let mask = 1; mask < totalSubsets; mask++) {
    const sub: string[] = [];
    for (let i = 0; i < capped.length; i++) {
      if (mask & (1 << i)) sub.push(capped[i]);
    }
    if (sub.length < capped.length) {
      subsets.push(sub);
    }
  }

  // Sort by largest number of days kept, then fewest missed classes
  subsets.sort((a, b) => {
    if (b.length !== a.length) return b.length - a.length;
    const aClasses = a.reduce((s, d) => s + getClassesForDate(d, timetable, calendarEvents).length, 0);
    const bClasses = b.reduce((s, d) => s + getClassesForDate(d, timetable, calendarEvents).length, 0);
    return bClasses - aClasses;
  });

  for (const sub of subsets) {
    if (areAllSubjectsSafeOnDates(subjects, sub, timetable, calendarEvents)) {
      const missedClassesCount = sub.reduce(
        (s, d) => s + getClassesForDate(d, timetable, calendarEvents).length,
        0
      );
      const dayNames = sub.map((d) =>
        parseIsoDate(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      );
      return {
        dates: sub,
        label:
          sub.length === 1
            ? `Skip only ${parseIsoDate(sub[0]).toLocaleDateString('en-US', { weekday: 'long' })} instead`
            : `Take ${sub.length} days (${dayNames.join(', ')}) instead`,
        reason: 'Every subject stays at or above 75%',
        missedClassesCount,
      };
    }
  }

  // Fallback: look +/- 7 days around the first selected date for a safe single day
  const anchor = parseIsoDate(sorted[0]);
  for (let offset = 1; offset <= 7; offset++) {
    for (const sign of [1, -1]) {
      const candidate = new Date(anchor);
      candidate.setDate(anchor.getDate() + sign * offset);
      const iso = toIsoDate(candidate);
      if (sorted.includes(iso)) continue;
      const disabled = getDateDisabledReason(iso, calendarEvents);
      if (disabled.disabled) continue;
      const classes = getClassesForDate(iso, timetable, calendarEvents);
      if (classes.length === 0) continue;
      if (areAllSubjectsSafeOnDates(subjects, [iso], timetable, calendarEvents)) {
        const dayLabel = candidate.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
        });
        return {
          dates: [iso],
          label: `Shift leave to ${dayLabel} instead`,
          reason: 'Every subject stays at or above 75%',
          missedClassesCount: classes.length,
        };
      }
    }
  }

  return null;
}

/**
 * Expands a start and end ISO date into an array of valid (non-disabled) ISO dates between them inclusive.
 */
export function expandDateRange(
  startIso: string,
  endIso: string,
  calendarEvents: CalendarEvent[]
): string[] {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  const [from, to] = start <= end ? [start, end] : [end, start];
  const result: string[] = [];

  const cursor = new Date(from);
  while (cursor <= to) {
    const iso = toIsoDate(cursor);
    if (!getDateDisabledReason(iso, calendarEvents).disabled) {
      result.push(iso);
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}
