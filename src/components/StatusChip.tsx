import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { AttendanceStatus } from '../types/attendance';

interface StatusChipProps {
  status: AttendanceStatus;
  label?: string;
  size?: 'sm' | 'md';
}

const STATUS_CONFIG: Record<
  AttendanceStatus,
  { defaultLabel: string; bgVar: string; textVar: string; Icon: typeof CheckCircle2 }
> = {
  safe: {
    defaultLabel: 'Safe',
    bgVar: 'var(--status-safe-bg)',
    textVar: 'var(--status-safe-text)',
    Icon: CheckCircle2,
  },
  watch: {
    defaultLabel: 'Watch',
    bgVar: 'var(--status-watch-bg)',
    textVar: 'var(--status-watch-text)',
    Icon: AlertTriangle,
  },
  risk: {
    defaultLabel: 'At risk',
    bgVar: 'var(--status-risk-bg)',
    textVar: 'var(--status-risk-text)',
    Icon: AlertCircle,
  },
};

export function StatusChip({ status, label, size = 'sm' }: StatusChipProps) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.Icon;
  const text = label ?? cfg.defaultLabel;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold tracking-tight ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
      style={{
        backgroundColor: cfg.bgVar,
        color: cfg.textVar,
      }}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}
