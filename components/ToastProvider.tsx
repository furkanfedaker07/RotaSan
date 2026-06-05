'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export type ToastType = 'success' | 'danger' | 'warning' | 'info' | 'error';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastContextType {
  showToast: (toast: Omit<Toast, 'id'> | string, type?: ToastType, message?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((toast: Omit<Toast, 'id'> | string, type?: ToastType, message?: string) => {
    const id = Math.random().toString(36).substring(7);
    
    // Handle both string and object formats
    let toastData: Omit<Toast, 'id'>;
    
    if (typeof toast === 'string') {
      // String format: showToast('Message', 'success')
      toastData = {
        title: toast,
        type: type || 'info',
        message: message,
      };
    } else {
      // Object format: showToast({ title: 'Message', type: 'success' })
      toastData = toast;
    }

    console.log('Toast gösteriliyor:', toastData); // Debug için
    setToasts((prev) => [...prev, { ...toastData, id }]);

    // Auto-remove after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getToastClass = (type: ToastType) => {
    switch (type) {
      case 'success':
        return 'bg-green-500 text-white';
      case 'danger':
      case 'error':
        return 'bg-red-500 text-white';
      case 'warning':
        return 'bg-yellow-500 text-gray-900';
      case 'info':
        return 'bg-blue-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getToastIcon = (type: ToastType) => {
    switch (type) {
      case 'success':
        return 'bi-check-circle-fill';
      case 'danger':
      case 'error':
        return 'bi-x-circle-fill';
      case 'warning':
        return 'bi-exclamation-triangle-fill';
      case 'info':
        return 'bi-info-circle-fill';
      default:
        return 'bi-bell-fill';
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Container */}
      {toasts.length > 0 && (
        <div
          className="fixed top-4 right-4 z-[9999] flex flex-col gap-3"
          aria-live="polite"
          aria-atomic="true"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`${getToastClass(toast.type)} rounded-xl shadow-2xl border border-white/20 backdrop-blur-sm`}
              role="alert"
              style={{ 
                minWidth: '320px', 
                maxWidth: '420px',
                animation: 'slideInRight 0.3s ease-out'
              }}
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3 flex-1">
                    <i className={`bi ${getToastIcon(toast.type)} text-xl flex-shrink-0`}></i>
                    <strong className="text-base font-semibold">{toast.title}</strong>
                  </div>
                  <button
                    type="button"
                    className="ml-4 text-white/80 hover:text-white transition-colors flex-shrink-0"
                    onClick={() => removeToast(toast.id)}
                    aria-label="Kapat"
                  >
                    <i className="bi bi-x-lg text-lg"></i>
                  </button>
                </div>
                {toast.message && (
                  <div className="text-white/90 text-sm mt-1 ml-8">
                    {toast.message}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes slideInRight {
            from {
              opacity: 0;
              transform: translateX(100%);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
        `
      }} />
    </ToastContext.Provider>
  );
}
