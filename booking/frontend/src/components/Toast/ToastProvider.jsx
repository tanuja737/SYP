import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import './Toast.css';

const ToastContext = createContext(null);

function normalizeMessage(input) {
  if (!input) return 'Something went wrong.';
  if (typeof input === 'string') return input;

  if (typeof input === 'object') {
    if (typeof input.message === 'string') return input.message;
    if (typeof input.error === 'string') return input.error;
    if (Array.isArray(input.errors) && input.errors.length > 0) {
      const first = input.errors[0];
      if (typeof first === 'string') return first;
      if (first && typeof first.message === 'string') return first.message;
    }
  }

  try {
    return JSON.stringify(input);
  } catch {
    return 'Something went wrong.';
  }
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timeoutsRef = useRef(new Map());

  const EXIT_MS = 180;

  const clearTimers = useCallback((id) => {
    const timers = timeoutsRef.current.get(id);
    if (!timers) return;
    if (timers.close) clearTimeout(timers.close);
    if (timers.remove) clearTimeout(timers.remove);
    timeoutsRef.current.delete(id);
  }, []);

  const finalizeRemove = useCallback(
    (id) => {
      clearTimers(id);
      setToasts((prev) => prev.filter((x) => x.id !== id));
    },
    [clearTimers]
  );

  const startRemove = useCallback(
    (id) => {
      setToasts((prev) => {
        const found = prev.find((t) => t.id === id);
        if (!found || found.leaving) return prev;
        return prev.map((t) => (t.id === id ? { ...t, leaving: true } : t));
      });

      const existing = timeoutsRef.current.get(id) || {};
      if (existing.remove) clearTimeout(existing.remove);
      const removeTimeout = setTimeout(() => finalizeRemove(id), EXIT_MS);
      timeoutsRef.current.set(id, { ...existing, remove: removeTimeout });
    },
    [finalizeRemove]
  );

  const remove = useCallback(
    (id) => startRemove(id),
    [startRemove]
  );

  const show = useCallback(
    (type, message, options = {}) => {
      const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
      const normalized = normalizeMessage(message);

      const toast = {
        id,
        type,
        message: normalized,
        leaving: false,
      };

      setToasts((prev) => {
        const next = [toast, ...prev].slice(0, 5);
        const nextIds = new Set(next.map((x) => x.id));
        prev.forEach((x) => {
          if (!nextIds.has(x.id)) clearTimers(x.id);
        });
        return next;
      });

      const duration =
        typeof options.duration === 'number'
          ? options.duration
          : type === 'error'
            ? 5000
            : 3000;

      const safeDuration = Math.max(duration, EXIT_MS + 50);
      const closeTimeout = setTimeout(() => startRemove(id), safeDuration - EXIT_MS);
      timeoutsRef.current.set(id, { close: closeTimeout, remove: null });

      return id;
    },
    [clearTimers, startRemove]
  );

  const api = useMemo(
    () => ({
      show,
      success: (msg, opts) => show('success', msg, opts),
      error: (msg, opts) => show('error', msg, opts),
      info: (msg, opts) => show('info', msg, opts),
      remove,
    }),
    [remove, show]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-container" role="status" aria-live="polite" aria-relevant="additions removals">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.type}${t.leaving ? ' toast--leaving' : ''}`}>
            <div className="toast-body">
              <div className="toast-title">
                {t.type === 'success' ? 'Success' : t.type === 'error' ? 'Error' : 'Info'}
              </div>
              <div className="toast-message">{t.message}</div>
            </div>
            <button className="toast-close" type="button" onClick={() => remove(t.id)} aria-label="Close">
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
