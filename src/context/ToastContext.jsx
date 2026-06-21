/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';

const ToastContext = createContext(null);

function ToastIcon({ type }) {
  if (type === 'success') return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
  if (type === 'error') return <AlertTriangle className="h-4 w-4 text-red-400" />;
  return <Info className="h-4 w-4 text-indigo-400" />;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const pushToast = useCallback(({ type = 'info', title, message }) => {
    const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const toast = { id, type, title, message };
    setToasts((prev) => [toast, ...prev]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const value = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-[100] space-y-2 w-[22rem] max-w-[calc(100vw-2rem)]">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="bg-slate-900/95 border border-slate-800 shadow-2xl rounded-2xl p-3 backdrop-blur flex gap-3"
          >
            <div className="pt-0.5">
              <ToastIcon type={t.type} />
            </div>
            <div className="min-w-0">
              {t.title && <div className="text-sm font-bold text-white truncate">{t.title}</div>}
              {t.message && <div className="text-xs text-slate-300 leading-relaxed">{t.message}</div>}
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
