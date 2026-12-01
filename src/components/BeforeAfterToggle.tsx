import React from 'react';
import { useAppContext } from '../state/AppContext';
import { useT } from '../i18n/useT';
import { SegmentedControl } from './ui/SegmentedControl';

export const BeforeAfterToggle: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { t } = useT();

  const isBefore = state.beforeAfterMode === 'before';
  const points = isBefore ? t.demo.beforePoints : t.demo.afterPoints;

  return (
    <div className="space-y-2.5">
      <SegmentedControl
        ariaLabel={t.demo.beforeAfterTitle}
        size="sm"
        value={state.beforeAfterMode}
        onChange={(mode) => dispatch({ type: 'SET_BEFORE_AFTER', mode })}
        options={[
          { value: 'before', label: t.demo.beforeLabel },
          { value: 'after', label: t.demo.afterLabel },
        ]}
      />

      <ul className="space-y-1.5 text-caption text-ink bg-surface border border-border rounded-card p-3">
        {points.map((pt, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className={isBefore ? 'text-status-err font-semibold' : 'text-status-ok font-semibold'}>
              {isBefore ? '✕' : '✓'}
            </span>
            <span>{pt}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
