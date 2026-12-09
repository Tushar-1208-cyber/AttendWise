import { useEffect, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Clock,
  Eye,
  Send,
  XCircle,
} from 'lucide-react';
import { parseIsoDate } from '../lib/attendance';
import { LeaveRequestItem, RequestStage } from '../types/attendance';

interface RequestsScreenProps {
  requests: LeaveRequestItem[];
  onNudgeMentor: (requestId: string) => void;
  onPlanNew: () => void;
}

const STAGE_BADGE: Record<
  RequestStage,
  { bg: string; text: string; Icon: typeof CheckCircle2 }
> = {
  Sent: { bg: 'rgba(0, 152, 255, 0.14)', text: '#0062A8', Icon: Send },
  'Faculty reviewing': {
    bg: 'var(--status-watch-bg)',
    text: 'var(--status-watch-text)',
    Icon: Eye,
  },
  Approved: {
    bg: 'var(--status-safe-bg)',
    text: 'var(--status-safe-text)',
    Icon: CheckCircle2,
  },
  Rejected: {
    bg: 'var(--status-risk-bg)',
    text: 'var(--status-risk-text)',
    Icon: XCircle,
  },
};

export function RequestsScreen({
  requests,
  onNudgeMentor,
  onPlanNew,
}: RequestsScreenProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const hasActiveCooldown = requests.some(
      (r) => r.lastNudgedAt && Date.now() - r.lastNudgedAt < 30_000
    );
    if (!hasActiveCooldown) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [requests]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[var(--heading-brand)]">
              Leave Requests
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Track mentor reviews & past leave decisions
            </p>
          </div>
          <button
            type="button"
            onClick={onPlanNew}
            className="min-h-[38px] rounded-xl bg-[var(--color-digii-red)] px-3 py-1.5 text-xs font-bold text-white active:scale-95 transition-transform"
          >
            + New
          </button>
        </div>

        <div className="space-y-3">
          {requests.map((req) => {
            const badge = STAGE_BADGE[req.stage];
            const BadgeIcon = badge.Icon;
            const isPending = req.stage === 'Sent' || req.stage === 'Faculty reviewing';
            const cooldownRemaining = req.lastNudgedAt
              ? Math.max(0, Math.ceil((30_000 - (now - req.lastNudgedAt)) / 1000))
              : 0;

            const dateRangeLabel = req.dates
              .map((d) =>
                parseIsoDate(d).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })
              )
              .join(', ');

            const steps: Array<{ label: string; time?: string; done: boolean }> = [
              { label: 'Sent', time: req.submittedAt, done: true },
              {
                label: 'Faculty reviewing',
                time: req.reviewedAt ?? (req.stage === 'Faculty reviewing' ? 'In progress' : undefined),
                done:
                  req.stage === 'Faculty reviewing' ||
                  req.stage === 'Approved' ||
                  req.stage === 'Rejected',
              },
              {
                label: req.stage === 'Rejected' ? 'Rejected' : 'Approved',
                time: req.decisionAt,
                done: req.stage === 'Approved' || req.stage === 'Rejected',
              },
            ];

            return (
              <article
                key={req.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-primary)] p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {req.reason}
                    </span>
                    <h2 className="mt-0.5 text-sm font-extrabold text-[var(--text-primary)]">
                      {dateRangeLabel}
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] tabular-nums">
                      {req.missedClassesCount} classes • {req.affectedSubjectNames.join(', ')}
                    </p>
                  </div>
                  <span
                    className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold"
                    style={{ backgroundColor: badge.bg, color: badge.text }}
                  >
                    <BadgeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{req.stage}</span>
                  </span>
                </div>

                {req.note && (
                  <p className="mt-2.5 rounded-xl bg-[var(--surface-secondary)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                    “{req.note}”
                  </p>
                )}

                {req.stage === 'Rejected' && req.rejectionReason && (
                  <div className="mt-2.5 rounded-xl border border-[var(--color-digii-red)]/30 bg-[var(--status-risk-bg)] px-3 py-2 text-xs font-medium text-[var(--status-risk-text)]">
                    <span className="font-bold">Mentor note: </span>
                    {req.rejectionReason}
                  </div>
                )}

                {/* Status Tracker Timeline */}
                <div className="mt-3.5 border-t border-[var(--border-subtle)] pt-3">
                  <div className="space-y-2">
                    {steps.map((st, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              st.done
                                ? req.stage === 'Rejected' && idx === 2
                                  ? 'bg-[var(--color-digii-red)]'
                                  : 'bg-[#00D647]'
                                : 'bg-gray-300 dark:bg-slate-600'
                            }`}
                            aria-hidden="true"
                          />
                          <span
                            className={
                              st.done
                                ? 'font-semibold text-[var(--text-primary)]'
                                : 'text-[var(--text-muted)]'
                            }
                          >
                            {st.label}
                          </span>
                        </div>
                        <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          {st.time ?? 'Pending'}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Rate-limited Nudge Mentor button */}
                  {isPending && (
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[var(--text-muted)]">
                        Mentor: {req.mentorName}
                      </span>
                      <button
                        type="button"
                        disabled={cooldownRemaining > 0}
                        onClick={() => onNudgeMentor(req.id)}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                          cooldownRemaining > 0
                            ? 'cursor-not-allowed bg-[var(--surface-secondary)] text-[var(--text-muted)]'
                            : 'border border-[var(--color-digii-royal)]/30 bg-[var(--color-digii-royal)]/10 text-[var(--color-digii-royal)] dark:text-[#7AA6FF] active:scale-95'
                        }`}
                      >
                        {cooldownRemaining > 0 ? (
                          <>
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span className="tabular-nums">Nudged ({cooldownRemaining}s)</span>
                          </>
                        ) : (
                          <>
                            <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Nudge mentor</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
