"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

export type ToastType = "success" | "error" | "info";

type ToastItem = {
  id: number;
  message: string;
  type: ToastType;
};

type ToastContextValue = {
  showToast: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

let nextToastId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "info") => {
      const id = nextToastId++;
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      setTimeout(() => {
        dismiss(id);
      }, 3200);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Wadah Toast Notification Mengambang */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-20 right-4 z-[80] flex w-full max-w-xs flex-col gap-2 print:hidden"
      >
        {toasts.map((toast) => {
          const styleMap: Record<ToastType, { box: string; icon: string }> = {
            success: {
              box: "border-emerald-500/40 bg-emerald-950/95 text-emerald-50",
              icon: "✓",
            },
            error: {
              box: "border-rose-500/40 bg-rose-950/95 text-rose-50",
              icon: "!",
            },
            info: {
              box: "border-slate-700 bg-slate-900/95 text-slate-50",
              icon: "i",
            },
          };

          const style = styleMap[toast.type];

          return (
            <div
              key={toast.id}
              className={`animate-toast pointer-events-auto flex items-center justify-between gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-2xl backdrop-blur-md ${style.box}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[11px] font-black">
                  {style.icon}
                </span>
                <span className="leading-snug">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="shrink-0 rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Tutup notifikasi"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
