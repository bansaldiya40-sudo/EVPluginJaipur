import React from 'react';
import { X } from 'lucide-react';
import { useAppContext } from '../state/AppContext';
import { useT } from '../i18n/useT';
import { IconButton } from './ui/IconButton';

export const DemoGuide: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { t } = useT();

  if (state.demoGuideDismissed) return null;

  return (
    <div className="bg-surface border border-border rounded-card p-3 flex items-start justify-between gap-2 no-print">
      <div className="space-y-0.5">
        <p className="text-caption font-semibold text-forest">{t.demo.guideTitle}</p>
        <p className="text-caption text-ink">{t.demo.guideBody}</p>
      </div>
      <IconButton
        aria-label={t.demo.dismiss}
        onClick={() => dispatch({ type: 'DISMISS_DEMO_GUIDE' })}
        className="-mt-1 -mr-1 shrink-0"
      >
        <X className="w-4 h-4 text-muted" strokeWidth={1.5} />
      </IconButton>
    </div>
  );
};
