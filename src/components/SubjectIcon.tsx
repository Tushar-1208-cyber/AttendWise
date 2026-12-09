import { Code2, Cpu, Database, MessageSquare, Network, Sigma } from 'lucide-react';

interface SubjectIconProps {
  subjectId: string;
  colorHex: string;
  size?: 'sm' | 'md' | 'lg';
}

const ICON_MAP: Record<string, typeof Database> = {
  dbms: Database,
  os: Cpu,
  maths: Sigma,
  networks: Network,
  se: Code2,
  comm: MessageSquare,
};

export function SubjectIcon({ subjectId, colorHex, size = 'md' }: SubjectIconProps) {
  const Icon = ICON_MAP[subjectId] ?? Database;
  const boxClass =
    size === 'sm'
      ? 'h-8 w-8 rounded-lg'
      : size === 'lg'
        ? 'h-11 w-11 rounded-xl'
        : 'h-10 w-10 rounded-xl';
  const iconClass = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-[18px] w-[18px]';

  return (
    <div
      className={`${boxClass} flex shrink-0 items-center justify-center`}
      style={{
        backgroundColor: `${colorHex}18`,
        color: colorHex,
      }}
      aria-hidden="true"
    >
      <Icon className={iconClass} strokeWidth={2.2} />
    </div>
  );
}
