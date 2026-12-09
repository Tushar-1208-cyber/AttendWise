import { describe, expect, it } from 'vitest';
import {
  calculateClassesToRecover,
  calculateDayByDayImpact,
  calculateLeaveImpact,
  calculateOverallAttendance,
  calculatePercentage,
  expandDateRange,
  findSmartAlternative,
  generateRecoveryPlans,
  getAttendanceStatus,
  getClassesForDate,
  getDateDisabledReason,
} from './attendance';
import {
  CALENDAR_EVENTS_DEC_2026,
  INITIAL_SUBJECTS,
  REFERENCE_TODAY_ISO,
  WEEKLY_TIMETABLE,
} from '../data/mockData';

describe('attendance calculations', () => {
  it('calculates percentage accurately', () => {
    expect(calculatePercentage(13, 17)).toBeCloseTo(76.4705, 3);
    expect(calculatePercentage(12, 16)).toBe(75);
    expect(calculatePercentage(0, 0)).toBe(100);
  });

  it('classifies status thresholds correctly', () => {
    expect(getAttendanceStatus(80)).toBe('safe');
    expect(getAttendanceStatus(85.5)).toBe('safe');
    expect(getAttendanceStatus(79.99)).toBe('watch');
    expect(getAttendanceStatus(75)).toBe('watch');
    expect(getAttendanceStatus(74.99)).toBe('risk');
  });

  it('computes overall attendance across all 6 subjects', () => {
    const overall = calculateOverallAttendance(INITIAL_SUBJECTS);
    expect(overall.attended).toBe(84);
    expect(overall.total).toBe(103);
    expect(overall.pct).toBeCloseTo(81.553, 2);
    expect(overall.status).toBe('safe');
  });

  it('disables weekends, holidays, and exam days', () => {
    expect(getDateDisabledReason('2026-12-12', CALENDAR_EVENTS_DEC_2026)).toEqual({
      disabled: true,
      label: 'Saturday',
      kind: 'weekend',
    });
    expect(getDateDisabledReason('2026-12-16', CALENDAR_EVENTS_DEC_2026)).toEqual({
      disabled: true,
      label: 'Founders Day',
      kind: 'holiday',
    });
    expect(getDateDisabledReason('2026-12-21', CALENDAR_EVENTS_DEC_2026)).toEqual({
      disabled: true,
      label: 'Internal Exam',
      kind: 'exam',
    });
    expect(getDateDisabledReason('2026-12-10', CALENDAR_EVENTS_DEC_2026)).toEqual({
      disabled: false,
    });
  });

  it('calculates leave impact by increasing total by missed classes and pinning at-risk subjects first', () => {
    // Dec 10 (Thu) + Dec 11 (Fri): Thu has DBMS, OS, Maths; Fri has SE, Comm, Networks
    const impacts = calculateLeaveImpact(
      INITIAL_SUBJECTS,
      ['2026-12-10', '2026-12-11'],
      WEEKLY_TIMETABLE,
      CALENDAR_EVENTS_DEC_2026
    );

    expect(impacts.length).toBe(6);
    // DBMS (13/18 = 72.22%), OS (14/19 = 73.68%), Maths (12/17 = 70.59%) are all at risk & pinned to top
    const atRisk = impacts.filter((i) => i.isAtRiskAfter);
    expect(atRisk.map((i) => i.subject.id)).toEqual(['maths', 'dbms', 'os']);
    expect(impacts[0].afterPct).toBeCloseTo((12 / 17) * 100, 2);
    expect(impacts[0].deltaPct).toBeCloseTo((12 / 17) * 100 - 75, 2);
  });

  it('calculates exact classes needed to recover to 75%: ceil((0.75*total - attended)/0.25)', () => {
    // Maths after missing 1 class: 12 / 17 -> (0.75*17 - 12)/0.25 = (12.75 - 12)/0.25 = 3
    expect(calculateClassesToRecover(12, 17)).toBe(3);
    // DBMS after missing 1 class: 13 / 18 -> (0.75*18 - 13)/0.25 = (13.5 - 13)/0.25 = 2
    expect(calculateClassesToRecover(13, 18)).toBe(2);
    // OS after missing 1 class: 14 / 19 -> (0.75*19 - 14)/0.25 = (14.25 - 14)/0.25 = 1
    expect(calculateClassesToRecover(14, 19)).toBe(1);
    // Already >= 75% -> 0
    expect(calculateClassesToRecover(15, 20)).toBe(0);
  });

  it('generates recovery plans with projected dates', () => {
    const plans = generateRecoveryPlans(
      INITIAL_SUBJECTS,
      ['2026-12-10', '2026-12-11'],
      WEEKLY_TIMETABLE,
      CALENDAR_EVENTS_DEC_2026,
      REFERENCE_TODAY_ISO
    );
    expect(plans.length).toBe(3);
    const mathsPlan = plans.find((p) => p.subject.id === 'maths');
    expect(mathsPlan?.classesNeeded).toBe(3);
    expect(mathsPlan?.upcomingDates.length).toBe(3);
    expect(mathsPlan?.recoveryDate).toBe(mathsPlan?.upcomingDates[2]);
  });

  it('finds smart alternative keeping all subjects >= 75%', () => {
    // Selecting Thu Dec 10 + Fri Dec 11 puts DBMS/OS/Maths at risk.
    // Smart alternative should suggest skipping only Friday Dec 11.
    const alt = findSmartAlternative(
      INITIAL_SUBJECTS,
      ['2026-12-10', '2026-12-11'],
      WEEKLY_TIMETABLE,
      CALENDAR_EVENTS_DEC_2026
    );
    expect(alt).not.toBeNull();
    expect(alt?.dates).toEqual(['2026-12-11']);
    expect(alt?.label).toContain('Friday');
  });

  it('computes day-by-day impact and identifies valid classes per day', () => {
    const dayImpacts = calculateDayByDayImpact(
      INITIAL_SUBJECTS,
      ['2026-12-10', '2026-12-11'],
      WEEKLY_TIMETABLE,
      CALENDAR_EVENTS_DEC_2026
    );
    expect(dayImpacts).toHaveLength(2);
    expect(dayImpacts[0].subjectsAtRiskCount).toBe(3);
    expect(dayImpacts[1].subjectsAtRiskCount).toBe(0);
    expect(getClassesForDate('2026-12-16', WEEKLY_TIMETABLE, CALENDAR_EVENTS_DEC_2026)).toEqual([]);
  });

  it('expands date range skipping weekends and holidays', () => {
    // Dec 11 (Fri) to Dec 14 (Mon) -> should skip Sat Dec 12 and Sun Dec 13
    const expanded = expandDateRange('2026-12-11', '2026-12-14', CALENDAR_EVENTS_DEC_2026);
    expect(expanded).toEqual(['2026-12-11', '2026-12-14']);
  });
});
