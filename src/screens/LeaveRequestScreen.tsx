import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Paperclip,
  Send,
  UserCheck,
  X,
} from 'lucide-react';
import {
  calculateLeaveImpact,
  getClassesForDate,
  parseIsoDate,
} from '../lib/attendance';
import {
  CALENDAR_EVENTS_DEC_2026,
  STUDENT_PROFILE,
  WEEKLY_TIMETABLE,
} from '../data/mockData';
import { LeaveReason, LeaveRequestItem, Subject } from '../types/attendance';

interface LeaveRequestScreenProps {
  subjects: Subject[];
  selectedDates: string[];
  onBack: () => void;
  onSubmitRequest: (req: LeaveRequestItem) => void;
}

const REASONS: LeaveReason[] = ['Medical', 'Family', 'Event/OD', 'Personal'];

export function LeaveRequestScreen({
  subjects,
  selectedDates,
  onBack,
  onSubmitRequest,
}: LeaveRequestScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const [reason, setReason] = useState<LeaveReason>('Family');
  const [note, setNote] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined);
  const [submitted, setSubmitted] = useState(false);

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

  const missedClassesCount = useMemo(
    () =>
      selectedDates.reduce(
        (sum, d) => sum + getClassesForDate(d, WEEKLY_TIMETABLE, CALENDAR_EVENTS_DEC_2026).length,
        0
      ),
    [selectedDates]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq: LeaveRequestItem = {
      id: `req-${Date.now().toString().slice(-4)}`,
      dates: [...selectedDates].sort(),
      missedClassesCount,
      affectedSubjectNames: impacts.map((i) => i.subject.shortName),
      reason,
      note: note.trim() || 'Planned leave submitted via AttendWise.',
      attachmentName,
      mentorName: STUDENT_PROFILE.mentorName,
      stage: 'Sent',
      submittedAt: 'Just now',
    };
    setSubmitted(true);
    setTimeout(() => {
      onSubmitRequest(newReq);
    }, shouldReduceMotion ? 250 : 950);
  };

  if (submitted) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={shouldReduceMotion ? { scale: 1 } : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--status-safe-bg)] text-[var(--status-safe-text)]"
        >
          <Check className="h-8 w-8" strokeWidth={2.8} aria-hidden="true" />
        </motion.div>
        <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
          Leave request sent
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Routed to {STUDENT_PROFILE.mentorName}. Opening your status tracker…
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <form
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-28"
      >
        {/* Header */}
        <div className="mb-4 flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] text-[var(--text-primary)] active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[var(--heading-brand)]">
              Request Leave
            </h1>
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              {selectedDates.length} {selectedDates.length === 1 ? 'day' : 'days'} •{' '}
              {missedClassesCount} classes missed
            </p>
          </div>
        </div>

        {/* Selected Dates Summary */}
        <div className="mb-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Dates
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {[...selectedDates].sort().map((d) => (
              <span
                key={d}
                className="rounded-lg bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)]"
              >
                {parseIsoDate(d).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            ))}
          </div>
        </div>

        {/* Mentor Routing Card */}
        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-digii-royal)]/10 text-[var(--color-digii-royal)] dark:bg-[#7AA6FF]/15 dark:text-[#7AA6FF]">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Routed to
            </p>
            <p className="truncate text-sm font-bold text-[var(--text-primary)]">
              {STUDENT_PROFILE.mentorName}
            </p>
            <p className="truncate text-xs text-[var(--text-muted)]">
              Faculty Mentor • Dept. of CSE
            </p>
          </div>
        </div>

        {/* Reason Picker */}
        <div className="mb-4">
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Reason
          </label>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Leave reason">
            {REASONS.map((r) => {
              const selected = reason === r;
              return (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setReason(r)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                    selected
                      ? 'border-[var(--color-digii-red)] bg-[var(--color-digii-red)] text-white shadow-sm'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-primary)] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]'
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Note */}
        <div className="mb-4">
          <label
            htmlFor="leave-note"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
          >
            Note for mentor (optional)
          </label>
          <textarea
            id="leave-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Share brief context, e.g. family function or clinic visit..."
            className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        {/* Optional Attachment */}
        <div className="mb-4">
          {attachmentName ? (
            <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                <Paperclip className="h-4 w-4 text-[var(--color-digii-royal)]" aria-hidden="true" />
                <span>{attachmentName}</span>
              </div>
              <button
                type="button"
                onClick={() => setAttachmentName(undefined)}
                aria-label="Remove attachment"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAttachmentName('supporting_document.pdf')}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-primary)] px-3 py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Paperclip className="h-4 w-4" aria-hidden="true" />
              <span>Attach supporting document (optional)</span>
            </button>
          )}
        </div>

        {/* Sticky Submit */}
        <div className="absolute inset-x-0 bottom-2 z-10 px-4">
          <button
            type="submit"
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--color-digii-red)] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/25 active:scale-[0.98] transition-transform"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send to {STUDENT_PROFILE.mentorName}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
