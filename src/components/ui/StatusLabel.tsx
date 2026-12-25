import { AlertCircle, AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';

type StatusTone = 'success' | 'warning' | 'danger' | 'neutral';

interface StatusLabelProps {
  tone: StatusTone;
  label: string;
}

const TONE_MAP: Record<StatusTone, { color: string; Icon: typeof CheckCircle2 }> = {
  success: { color: 'text-[#166534]', Icon: CheckCircle2 },
  warning: { color: 'text-[#A16207]', Icon: AlertTriangle },
  danger: { color: 'text-[#B42318]', Icon: AlertCircle },
  neutral: { color: 'text-[#5C6470]', Icon: RotateCcw },
};

export function StatusLabel({ tone, label }: StatusLabelProps) {
  const { color, Icon } = TONE_MAP[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap ${color}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
      {label}
    </span>
  );
}
