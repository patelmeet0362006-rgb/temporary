import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-10 h-10 rounded-[8px] bg-[#ECEEF2] text-[#5C6470] flex items-center justify-center mb-3">
        <Inbox className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <h3 className="text-[15px] font-semibold text-[#161920] mb-1">{title}</h3>
      <p className="text-[13px] text-[#5C6470] max-w-md leading-relaxed mb-4">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load dashboard data',
  description,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="bg-[#FEF3F2] border border-[#FECACA] rounded-[8px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-[#B42318] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
        <div>
          <h3 className="text-[14px] font-semibold text-[#912018]">{title}</h3>
          <p className="text-[13px] text-[#B42318] mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="danger" size="sm" onClick={onRetry}>
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Retry
        </Button>
      )}
    </div>
  );
}
