type FeedbackBannerProps = {
  tone: 'success' | 'warning' | 'error' | 'info';
  message: string;
};

const toneClasses: Record<FeedbackBannerProps['tone'], string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  error: 'border-red-200 bg-red-50 text-red-800',
  info: 'border-slate-200 bg-slate-50 text-slate-800',
};

export function FeedbackBanner({ tone, message }: FeedbackBannerProps) {
  return (
    <p role="status" aria-live="polite" className={`mt-3 rounded-lg border px-3 py-2 text-sm ${toneClasses[tone]}`}>
      {message}
    </p>
  );
}
