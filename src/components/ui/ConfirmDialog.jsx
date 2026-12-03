import React from 'react';
import { Modal } from './Modal';
import { usePrototype } from '../../context/PrototypeContext';

export function ConfirmDialog() {
  const { confirmState, setConfirmState } = usePrototype();

  if (!confirmState) return null;

  const close = () => setConfirmState(null);
  const handleConfirm = () => {
    confirmState.onConfirm?.();
    close();
  };

  return (
    <Modal
      open={Boolean(confirmState)}
      onClose={close}
      compact
      kicker={confirmState.kicker || 'CONFIRM ACTION'}
      title={confirmState.title || 'Proceed with action?'}
      footer={
        <>
          <button type="button" className="btn secondary" onClick={close}>
            {confirmState.cancelLabel || 'Cancel'}
          </button>
          <button
            type="button"
            className={`btn ${confirmState.tone === 'danger' ? 'danger' : 'primary'}`}
            onClick={handleConfirm}
          >
            {confirmState.confirmLabel || 'Confirm'}
          </button>
        </>
      }
    >
      <p style={{ fontSize: 12.5, color: 'var(--text-body)', lineHeight: 1.55 }}>
        {confirmState.message}
      </p>
    </Modal>
  );
}
