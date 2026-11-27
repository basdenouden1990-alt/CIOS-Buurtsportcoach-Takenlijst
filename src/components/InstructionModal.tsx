import React, { useEffect } from 'react';
import { Download, FileText, X } from 'lucide-react';
import { DatapuntTask } from '../data/datapunten';

interface InstructionModalProps {
  task: DatapuntTask | null;
  onClose: () => void;
}

export const InstructionModal: React.FC<InstructionModalProps> = ({
  task,
  onClose,
}) => {
  useEffect(() => {
    if (!task) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [task, onClose]);

  if (!task || !task.instructionUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="instruction-modal-title"
    >
      <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#0B243D] px-6 py-4 text-white">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-sky-200">
              {String(task.order).padStart(2, '0')}. {task.title} · Deadline{' '}
              {task.deadlineLabel}
              {task.deadlineTime ? ` (${task.deadlineTime})` : ''}
            </p>
            <h2
              id="instruction-modal-title"
              className="mt-0.5 truncate text-base font-semibold text-white"
            >
              {task.instructionLabel ?? `Toetsinstructie ${task.title}`}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={task.instructionUrl}
              download
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#2793DD] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D87D1]"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Sluiten"
              className="rounded-lg p-1.5 text-sky-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Embedded PDF Viewer */}
        <div className="relative flex-1 bg-slate-100">
          <iframe
            src={task.instructionUrl}
            title={task.instructionLabel ?? task.title}
            className="h-full w-full border-0"
          />
          <noscript>
            <div className="p-6 text-center text-sm text-slate-700">
              Open of download het document rechtstreeks via de knop bovenaan.
            </div>
          </noscript>
        </div>

        {/* Footer fallback link */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-6 py-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-[#125E84]" />
            Wordt de PDF niet weergegeven in je browser? Download het bestand
            direct.
          </span>
          <a
            href={task.instructionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#125E84] hover:underline"
          >
            Open in nieuw tabblad
          </a>
        </div>
      </div>
    </div>
  );
};
