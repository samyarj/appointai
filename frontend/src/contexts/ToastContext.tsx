import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextType {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = (): ToastContextType => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
};

export const ToastProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const push = useCallback(
    (type: ToastType, message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts(prev => [...prev.slice(-3), { id, type, message }]);
      setTimeout(
        () => {
          dismiss(id);
        },
        type === "error" ? 5000 : 3200
      );
    },
    [dismiss]
  );

  const value: ToastContextType = {
    success: useCallback((msg: string) => push("success", msg), [push]),
    error: useCallback((msg: string) => push("error", msg), [push]),
    info: useCallback((msg: string) => push("info", msg), [push]),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-[70] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`animate-toast-in pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg backdrop-blur-md text-sm font-medium ${
              toast.type === "success"
                ? "bg-white/95 dark:bg-[#1b1d22]/95 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200"
                : toast.type === "error"
                  ? "bg-white/95 dark:bg-[#1b1d22]/95 border-rose-200 dark:border-rose-800/60 text-rose-900 dark:text-rose-200"
                  : "bg-white/95 dark:bg-[#1b1d22]/95 border-[#e6e3da] dark:border-[#2a2d34] text-[#141413] dark:text-[#f4f4f1]"
            }`}
          >
            <span className="mt-0.5 shrink-0">
              {toast.type === "success" && (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              )}
              {toast.type === "error" && (
                <AlertCircle className="w-4 h-4 text-rose-500" />
              )}
              {toast.type === "info" && (
                <Info className="w-4 h-4 text-[#2d5bff] dark:text-[#4f77ff]" />
              )}
            </span>
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              onClick={() => dismiss(toast.id)}
              className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
