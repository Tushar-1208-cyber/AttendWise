import {
  CalendarEvent,
  LeaveRequestItem,
  Subject,
  TimetableSlot,
} from '../types/attendance';

export const STUDENT_PROFILE = {
  name: 'Aarav Sharma',
  firstName: 'Aarav',
  usn: '1DG24CS042',
  program: 'B.Tech Computer Science',
  semester: 'Semester 5',
  college: 'Digii Institute of Technology, Bengaluru',
  mentorName: 'Dr. Meera Iyer',
  mentorRole: 'Faculty Mentor • Dept. of CSE',
  mentorEmail: 'meera.iyer@digii-edu.example',
};

export const REFERENCE_TODAY_ISO = '2026-12-09'; // Wednesday, Dec 9, 2026

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'dbms',
    code: 'CS501',
    name: 'Database Management Systems',
    shortName: 'DBMS',
    faculty: 'Prof. Raghavendra Rao',
    colorHex: '#0098FF',
    accessibleTextHex: '#0062A8',
    attended: 13,
    total: 17,
    updatedLabel: 'Updated 2 min ago',
    history: [
      { id: 'db-1', date: '2026-12-08', type: 'Present', topic: 'B+ Tree Indexing & Splits', slotTime: '09:00 AM' },
      { id: 'db-2', date: '2026-12-07', type: 'Absent', topic: 'Query Optimization', slotTime: '09:00 AM' },
      { id: 'db-3', date: '2026-12-03', type: 'Present', topic: 'Normalization (BCNF & 4NF)', slotTime: '10:00 AM' },
      { id: 'db-4', date: '2026-12-01', type: 'Present', topic: 'Transaction Isolation Levels', slotTime: '09:00 AM' },
      { id: 'db-5', date: '2026-11-30', type: 'Medical', topic: 'Two-Phase Locking', slotTime: '09:00 AM' },
      { id: 'db-6', date: '2026-11-26', type: 'Present', topic: 'Relational Algebra', slotTime: '10:00 AM' },
    ],
  },
  {
    id: 'os',
    code: 'CS502',
    name: 'Operating Systems',
    shortName: 'OS',
    faculty: 'Dr. Kavitha Nair',
    colorHex: '#8A40FF',
    accessibleTextHex: '#6120CC',
    attended: 14,
    total: 18,
    updatedLabel: 'Updated 2 min ago',
    history: [
      { id: 'os-1', date: '2026-12-08', type: 'Present', topic: 'Virtual Memory & Page Faults', slotTime: '11:15 AM' },
      { id: 'os-2', date: '2026-12-07', type: 'Present', topic: 'Thrashing & Working Sets', slotTime: '10:00 AM' },
      { id: 'os-3', date: '2026-12-03', type: 'Absent', topic: 'Deadlock Avoidance (Banker)', slotTime: '11:15 AM' },
      { id: 'os-4', date: '2026-12-01', type: 'Present', topic: 'Semaphores & Mutexes', slotTime: '11:15 AM' },
      { id: 'os-5', date: '2026-11-30', type: 'OD', topic: 'CPU Scheduling Lab', slotTime: '10:00 AM' },
    ],
  },
  {
    id: 'maths',
    code: 'MA503',
    name: 'Discrete Mathematics',
    shortName: 'Maths',
    faculty: 'Prof. S. Venkatraman',
    colorHex: '#FF0086',
    accessibleTextHex: '#B80060',
    attended: 12,
    total: 16,
    updatedLabel: 'Updated 2 min ago',
    history: [
      { id: 'ma-1', date: '2026-12-08', type: 'Present', topic: 'Graph Coloring & Chromatic No.', slotTime: '02:00 PM' },
      { id: 'ma-2', date: '2026-12-04', type: 'Absent', topic: 'Planar Graphs & Euler Formula', slotTime: '02:00 PM' },
      { id: 'ma-3', date: '2026-12-02', type: 'Present', topic: 'Generating Functions', slotTime: '09:00 AM' },
      { id: 'ma-4', date: '2026-11-27', type: 'Present', topic: 'Recurrence Relations', slotTime: '02:00 PM' },
    ],
  },
  {
    id: 'networks',
    code: 'CS504',
    name: 'Computer Networks',
    shortName: 'Networks',
    faculty: 'Prof. Arjun Deshmukh',
    colorHex: '#FF5500',
    accessibleTextHex: '#B83D00',
    attended: 15,
    total: 18,
    updatedLabel: 'Updated 2 min ago',
    history: [
      { id: 'nw-1', date: '2026-12-07', type: 'Present', topic: 'TCP Congestion Control', slotTime: '02:00 PM' },
      { id: 'nw-2', date: '2026-12-04', type: 'Present', topic: 'UDP & Socket Programming', slotTime: '11:15 AM' },
      { id: 'nw-3', date: '2026-12-02', type: 'Absent', topic: 'OSPF & BGP Routing', slotTime: '11:15 AM' },
      { id: 'nw-4', date: '2026-11-28', type: 'Present', topic: 'Subnetting & CIDR', slotTime: '10:00 AM' },
    ],
  },
  {
    id: 'se',
    code: 'CS505',
    name: 'Software Engineering',
    shortName: 'Software Eng',
    faculty: 'Dr. Meera Iyer',
    colorHex: '#003399',
    accessibleTextHex: '#003399',
    attended: 17,
    total: 20,
    updatedLabel: 'Updated 2 min ago',
    history: [
      { id: 'se-1', date: '2026-12-08', type: 'Present', topic: 'Architecture Tradeoff Analysis', slotTime: '03:00 PM' },
      { id: 'se-2', date: '2026-12-04', type: 'Present', topic: 'Integration Testing Strategies', slotTime: '09:00 AM' },
      { id: 'se-3', date: '2026-12-02', type: 'Present', topic: 'Agile Sprint Retrospectives', slotTime: '02:00 PM' },
      { id: 'se-4', date: '2026-11-29', type: 'OD', topic: 'Design Patterns Workshop', slotTime: '09:00 AM' },
    ],
  },
  {
    id: 'comm',
    code: 'HS506',
    name: 'Technical Communication',
    shortName: 'Communication',
    faculty: 'Prof. Ananya Chatterjee',
    colorHex: '#00D647',
    accessibleTextHex: '#006B24',
    attended: 13,
    total: 14,
    updatedLabel: 'Updated 2 min ago',
    history: [
      { id: 'cm-1', date: '2026-12-04', type: 'Present', topic: 'Executive Summaries & Proposals', slotTime: '10:00 AM' },
      { id: 'cm-2', date: '2026-12-02', type: 'Present', topic: 'API Documentation Clarity', slotTime: '03:00 PM' },
      { id: 'cm-3', date: '2026-11-27', type: 'Present', topic: 'Technical Presentations', slotTime: '10:00 AM' },
    ],
  },
];

// Mon (1) - Fri (5) weekly timetable.
// Note: Friday (5) only has Software Eng, Communication, and Networks so skipping Friday keeps all >= 75%.
export const WEEKLY_TIMETABLE: TimetableSlot[] = [
  // Monday (1)
  { id: 'mon-1', dayOfWeek: 1, subjectId: 'dbms', startTime: '09:00', endTime: '09:55', room: 'CS-204' },
  { id: 'mon-2', dayOfWeek: 1, subjectId: 'os', startTime: '10:00', endTime: '10:55', room: 'CS-204' },
  { id: 'mon-3', dayOfWeek: 1, subjectId: 'networks', startTime: '14:00', endTime: '14:55', room: 'Lab-3' },

  // Tuesday (2)
  { id: 'tue-1', dayOfWeek: 2, subjectId: 'dbms', startTime: '09:00', endTime: '09:55', room: 'CS-204' },
  { id: 'tue-2', dayOfWeek: 2, subjectId: 'os', startTime: '11:15', endTime: '12:10', room: 'CS-201' },
  { id: 'tue-3', dayOfWeek: 2, subjectId: 'maths', startTime: '14:00', endTime: '14:55', room: 'LH-102' },
  { id: 'tue-4', dayOfWeek: 2, subjectId: 'se', startTime: '15:00', endTime: '15:55', room: 'CS-204' },

  // Wednesday (3)
  { id: 'wed-1', dayOfWeek: 3, subjectId: 'maths', startTime: '09:00', endTime: '09:55', room: 'LH-102' },
  { id: 'wed-2', dayOfWeek: 3, subjectId: 'networks', startTime: '11:15', endTime: '12:10', room: 'CS-202' },
  { id: 'wed-3', dayOfWeek: 3, subjectId: 'se', startTime: '14:00', endTime: '14:55', room: 'CS-204' },
  { id: 'wed-4', dayOfWeek: 3, subjectId: 'comm', startTime: '15:00', endTime: '15:55', room: 'SH-105' },

  // Thursday (4)
  { id: 'thu-1', dayOfWeek: 4, subjectId: 'dbms', startTime: '10:00', endTime: '10:55', room: 'CS-204' },
  { id: 'thu-2', dayOfWeek: 4, subjectId: 'os', startTime: '11:15', endTime: '12:10', room: 'CS-201' },
  { id: 'thu-3', dayOfWeek: 4, subjectId: 'maths', startTime: '14:00', endTime: '14:55', room: 'LH-102' },

  // Friday (5) — Safe-to-skip day in the demo
  { id: 'fri-1', dayOfWeek: 5, subjectId: 'se', startTime: '09:00', endTime: '09:55', room: 'CS-204' },
  { id: 'fri-2', dayOfWeek: 5, subjectId: 'comm', startTime: '10:00', endTime: '10:55', room: 'SH-105' },
  { id: 'fri-3', dayOfWeek: 5, subjectId: 'networks', startTime: '11:15', endTime: '12:10', room: 'CS-202' },
];

export const CALENDAR_EVENTS_DEC_2026: CalendarEvent[] = [
  { date: '2026-12-16', kind: 'holiday', label: 'Founders Day' },
  { date: '2026-12-21', kind: 'exam', label: 'Internal Exam' },
  { date: '2026-12-22', kind: 'exam', label: 'Internal Exam' },
  { date: '2026-12-25', kind: 'holiday', label: 'Christmas' },
];

export const INITIAL_REQUESTS: LeaveRequestItem[] = [
  {
    id: 'req-101',
    dates: ['2026-11-30'],
    missedClassesCount: 3,
    affectedSubjectNames: ['DBMS', 'OS', 'Networks'],
    reason: 'Medical',
    note: 'Viral fever — attached clinic prescription from Campus Health Centre.',
    attachmentName: 'health_centre_rx.pdf',
    mentorName: 'Dr. Meera Iyer',
    stage: 'Approved',
    submittedAt: 'Nov 29, 4:10 PM',
    reviewedAt: 'Nov 30, 9:20 AM',
    decisionAt: 'Nov 30, 11:05 AM',
  },
  {
    id: 'req-102',
    dates: ['2026-11-20', '2026-11-21'],
    missedClassesCount: 6,
    affectedSubjectNames: ['DBMS', 'OS', 'Maths', 'Networks'],
    reason: 'Personal',
    note: 'Attending cousin’s wedding out of town.',
    mentorName: 'Dr. Meera Iyer',
    stage: 'Rejected',
    submittedAt: 'Nov 18, 6:45 PM',
    reviewedAt: 'Nov 19, 10:15 AM',
    decisionAt: 'Nov 19, 2:30 PM',
    rejectionReason: 'Discrete Maths was at 74% before this leave. Please attend Friday lab first.',
  },
];
