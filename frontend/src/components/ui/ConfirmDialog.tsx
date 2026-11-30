import React, { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm?: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmButtonClass?: string;
  buttons?: { label: string; action: () => void; className: string }[];
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Delete",
  cancelText = "Cancel",
  confirmButtonClass = "bg-rose-600 hover:bg-rose-700 text-white",
  buttons,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-[90] p-4"
      onClick={onCancel}
    >
      <div
        className="animate-modal-in bg-white dark:bg-[#17181c] p-6 rounded-2xl shadow-2xl max-w-md w-full border border-[#e6e3da] dark:border-[#2a2d34]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-semibold text-[#141413] dark:text-[#f4f4f1]">
              {title}
            </h3>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg text-[#68665f] dark:text-[#9c9b94] hover:bg-[#f1efe9] dark:hover:bg-[#202227] transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#68665f] dark:text-[#9c9b94] mb-6 leading-relaxed pl-12">
          {message}
        </p>

        {buttons ? (
          <div className="flex flex-col gap-2.5">
            {buttons.map((btn, idx) => (
              <button key={idx} onClick={btn.action} className={btn.className}>
                {btn.label}
              </button>
            ))}
            <button
              onClick={onCancel}
              className="mt-1 py-2 text-xs font-medium text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1] transition-colors"
            >
              {cancelText}
            </button>
          </div>
        ) : (
          <div className="flex justify-end gap-2.5">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-[#141413] dark:text-[#f4f4f1] bg-[#f7f6f2] dark:bg-[#202227] hover:bg-[#ebe8df] dark:hover:bg-[#2a2d34] rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] transition-colors"
            >
              {cancelText}
            </button>
            {onConfirm && (
              <button
                onClick={onConfirm}
                className={`px-4 py-2 text-sm rounded-xl font-medium transition-colors shadow-xs ${confirmButtonClass}`}
              >
                {confirmText}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
