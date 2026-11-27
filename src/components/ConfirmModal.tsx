import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

export interface ConfirmDialogOptions {
  title: string;
  description: string;
  items?: string[];
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
}

interface ConfirmModalProps {
  open: boolean;
  options: ConfirmDialogOptions | null;
  isLoading?: boolean;
  progressText?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  options,
  isLoading = false,
  progressText = null,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, isLoading, onCancel]);

  if (!open || !options) return null;

  const isDanger = options.variant === 'danger';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            {isDanger ? (
              <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#125E84]" />
            )}
            <h2
              id="confirm-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              {options.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            aria-label="Sluiten"
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <p className="text-sm leading-relaxed text-slate-600">
            {options.description}
          </p>

          {isLoading && progressText && (
            <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-medium text-[#0B243D]">
              {progressText}
            </div>
          )}

          {options.items && options.items.length > 0 && (
            <div className="max-h-52 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="mb-2 text-xs font-medium text-slate-500">
                Betrokken onderdelen ({options.items.length}):
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {options.items.map((item, idx) => (
                  <li key={idx} className="flex items-baseline gap-2">
                    <span className="font-mono text-slate-400 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#125E84] disabled:opacity-50"
          >
            {options.cancelLabel ?? 'Annuleren'}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 ${
              isDanger
                ? 'bg-red-600 hover:bg-red-700 focus-visible:outline-red-600'
                : 'bg-[#125E84] hover:bg-[#094D6E] focus-visible:outline-[#125E84]'
            }`}
          >
            {isLoading ? 'Bezig met uitrollen...' : options.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
