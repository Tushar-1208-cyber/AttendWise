export type AttendanceStatus = 'safe' | 'watch' | 'risk';

export type EntryType = 'Present' | 'Absent' | 'Medical' | 'OD';

export interface HistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  type: EntryType;
  topic: string;
  slotTime: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  shortName: string;
  faculty: string;
  colorHex: string;
  accessibleTextHex: string;
  attended: number;
  total: number;
  updatedLabel: string;
  history: HistoryEntry[];
}

export interface TimetableSlot {
  id: string;
  dayOfWeek: 1 | 2 | 3 | 4 | 5; // 1 = Mon .. 5 = Fri
  subjectId: string;
  startTime: string;
  endTime: string;
  room: string;
}

export interface CalendarEvent {
  date: string; // YYYY-MM-DD
  kind: 'holiday' | 'exam';
  label: string;
}

export type LeaveReason = 'Medical' | 'Family' | 'Event/OD' | 'Personal';

export type RequestStage = 'Sent' | 'Faculty reviewing' | 'Approved' | 'Rejected';

export interface LeaveRequestItem {
  id: string;
  dates: string[]; // YYYY-MM-DD[]
  missedClassesCount: number;
  affectedSubjectNames: string[];
  reason: LeaveReason;
  note: string;
  attachmentName?: string;
  mentorName: string;
  stage: RequestStage;
  submittedAt: string;
  reviewedAt?: string;
  decisionAt?: string;
  rejectionReason?: string;
  lastNudgedAt?: number;
}

export interface SubjectImpact {
  subject: Subject;
  beforePct: number;
  afterPct: number;
  deltaPct: number;
  missedCount: number;
  beforeStatus: AttendanceStatus;
  afterStatus: AttendanceStatus;
  plainLabel: string;
  isAtRiskAfter: boolean;
}

export interface DayImpact {
  date: string;
  missedSlots: Array<{
    slot: TimetableSlot;
    subject: Subject;
  }>;
  subjectsAtRiskCount: number;
  totalDropScore: number; // sum of absolute % drops across affected subjects
}

export interface RecoveryPlanItem {
  subject: Subject;
  projectedAttended: number;
  projectedTotal: number;
  projectedPct: number;
  classesNeeded: number;
  upcomingDates: string[]; // next N scheduled class dates after leave
  recoveryDate: string | null;
}

export interface SmartAlternative {
  dates: string[];
  label: string;
  reason: string;
  missedClassesCount: number;
}
