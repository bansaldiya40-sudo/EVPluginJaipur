import React from 'react';
import { X } from 'lucide-react';
import { IconButton } from './IconButton';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({ open, onClose, title, children }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] bg-bg rounded-t-card border-t border-x border-border shadow-sheet p-5 max-h-[82vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-h2 text-ink">{title}</h2>
          <IconButton aria-label="Close" onClick={onClose}>
            <X className="w-5 h-5" strokeWidth={1.5} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
};
