import React from 'react';
import { useSocket } from '../../context/SocketContext';
import { Bell, Info, AlertTriangle, CheckCircle, X, Zap } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, dismissToast } = useSocket();

  if (!toasts || toasts.length === 0) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'warning':
      case 'alert':
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      case 'error':
        return <AlertTriangle className="w-5 h-5 text-rose-400" />;
      default:
        return <Info className="w-5 h-5 text-indigo-400" />;
    }
  };

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-card toast-${toast.type || 'info'}`}>
          <div className="toast-icon-box">{getIcon(toast.type)}</div>
          <div className="toast-content">
            <div className="toast-header">
              <span className="toast-title">
                <Zap className="w-3 h-3 text-indigo-400 inline mr-1" />
                Live Notification
              </span>
              <span className="toast-time">Just now</span>
            </div>
            <p className="toast-body">{toast.message}</p>
          </div>
          <button
            type="button"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            title="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
