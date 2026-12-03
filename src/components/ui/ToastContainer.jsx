import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';

export function ToastContainer() {
  const { toasts } = usePrototype();
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.tone === 'amber' ? 'amber' : ''}`}>
          {toast.tone === 'amber' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
