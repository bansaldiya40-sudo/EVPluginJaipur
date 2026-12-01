import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface AccordionProps {
  title: string;
  summary?: string;
  rightBadge?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export const Accordion: React.FC<AccordionProps> = ({
  title,
  summary,
  rightBadge,
  defaultOpen = false,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="bg-bg border border-border rounded-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-surface/60 transition-colors duration-ui"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-body font-medium text-ink">{title}</span>
            {rightBadge}
          </div>
          {summary && !open && (
            <p className="text-caption text-muted truncate mt-0.5">{summary}</p>
          )}
        </div>
        {open ? (
          <ChevronUp className="w-5 h-5 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <ChevronDown className="w-5 h-5 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
        )}
      </button>

      {open && <div className="px-4 pb-4 pt-1 border-t border-border space-y-3">{children}</div>}
    </div>
  );
};
