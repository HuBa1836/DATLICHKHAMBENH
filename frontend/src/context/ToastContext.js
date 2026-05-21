import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ToastContext = createContext(null);

let nextToastId = 1;

const normalizeType = (type) => {
    const t = (type || 'info').toLowerCase();
    if (t === 'success' || t === 'warning' || t === 'error' || t === 'info') return t;
    return 'info';
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);
    const timeoutsRef = useRef(new Map());

    const dismiss = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        const tm = timeoutsRef.current.get(id);
        if (tm) {
            clearTimeout(tm);
            timeoutsRef.current.delete(id);
        }
    }, []);

    const showToast = useCallback((toast) => {
        const id = nextToastId++;
        const type = normalizeType(toast?.type);
        const title = toast?.title || (type === 'error' ? 'Có lỗi' : type === 'success' ? 'Thành công' : 'Thông báo');
        const message = toast?.message || '';
        const durationMs = Number.isFinite(toast?.durationMs) ? toast.durationMs : 3500;

        setToasts((prev) => [{ id, type, title, message }, ...prev].slice(0, 4));

        if (durationMs > 0) {
            const tm = setTimeout(() => dismiss(id), durationMs);
            timeoutsRef.current.set(id, tm);
        }

        return id;
    }, [dismiss]);

    useEffect(() => {
        const currentTimeouts = timeoutsRef.current;

        return () => {
            for (const tm of currentTimeouts.values()) clearTimeout(tm);
            currentTimeouts.clear();
        };
    }, []);

    return (
        <ToastContext.Provider value={{ showToast, dismiss }}>
            {children}
            <div className="app-toast-viewport" aria-live="polite" aria-relevant="additions">
                {toasts.map((t) => (
                    <div key={t.id} className={`app-toast app-toast-${t.type} shadow-sm`}>
                        <div className="app-toast-header">
                            <div className="app-toast-dot" aria-hidden="true"></div>
                            <div className="app-toast-title">{t.title}</div>
                            <button
                                type="button"
                                className="app-toast-close"
                                aria-label="Đóng"
                                onClick={() => dismiss(t.id)}
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>
                        {t.message ? <div className="app-toast-body">{t.message}</div> : null}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within ToastProvider');
    return ctx;
};
