import React from 'react';
import { DEMO_SCENARIOS } from '../data/scenarios';
import { ScenarioId } from '../state/types';
import { useT } from '../i18n/useT';

interface ScenarioDrawerProps {
  activeScenario: ScenarioId | null;
  onTrigger: (id: ScenarioId) => void;
}

export const ScenarioDrawer: React.FC<ScenarioDrawerProps> = ({
  activeScenario,
  onTrigger,
}) => {
  const { lang } = useT();

  return (
    <div className="grid grid-cols-1 gap-1.5">
      {DEMO_SCENARIOS.map((sc) => {
        const isActive = sc.id === activeScenario;
        return (
          <button
            key={sc.id}
            type="button"
            onClick={() => onTrigger(sc.id)}
            aria-pressed={isActive}
            className={[
              'w-full text-left px-3 py-2 rounded-control border transition-colors duration-ui',
              isActive
                ? 'border-forest bg-surface text-ink'
                : 'border-border bg-bg hover:bg-surface text-ink',
            ].join(' ')}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-caption font-semibold">
                {sc.num}. {lang === 'hi' ? sc.titleHi : sc.titleEn}
              </span>
              {isActive && (
                <span className="text-[11px] font-medium text-forest">Active</span>
              )}
            </div>
            <p className="text-[12px] leading-[16px] text-muted mt-0.5">
              {lang === 'hi' ? sc.summaryHi : sc.summaryEn}
            </p>
          </button>
        );
      })}
    </div>
  );
};
