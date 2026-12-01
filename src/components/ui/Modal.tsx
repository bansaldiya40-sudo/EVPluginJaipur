import React from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ open, onClose, title, children }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-ink/40"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] bg-bg rounded-card border border-border p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-h2 text-ink mb-2">{title}</h2>
        {children}
      </div>
    </div>
  );
};
