import React, { useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { useAppContext } from '../state/AppContext';
import { useT } from '../i18n/useT';
import { Button } from './ui/Button';
import { IconButton } from './ui/IconButton';
import { SegmentedControl } from './ui/SegmentedControl';
import { ScenarioDrawer } from './ScenarioDrawer';
import { BeforeAfterToggle } from './BeforeAfterToggle';
import { RamsChecklist } from './RamsChecklist';

interface PresenterPanelProps {
  open: boolean;
  onClose: () => void;
}

export const PresenterPanel: React.FC<PresenterPanelProps> = ({ open, onClose }) => {
  const { state, dispatch } = useAppContext();
  const { t, fmt } = useT();
  const [activeTab, setActiveTab] = useState<'scenarios' | 'beforeAfter' | 'rams'>('scenarios');

  if (!open) return null;

  const profileVal = state.vehicle.id === 'fleet-mg-zs' ? 'fleet' : 'nexon';

  return (
    <div
      className="fixed inset-0 z-50 hidden lg:flex justify-end bg-ink/25 no-print"
      onClick={onClose}
    >
      <aside
        aria-label={t.demo.presenterTitle}
        onClick={(e) => e.stopPropagation()}
        className="w-[400px] h-full bg-bg border-l border-border p-6 flex flex-col space-y-4 overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
          <div>
            <h2 className="text-h2 text-ink">{t.demo.presenterTitle}</h2>
            <p className="text-caption text-muted tabular-nums">
              {fmt(t.demo.tapCounter, { count: state.tapCount })} · Screen: {state.route}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="secondary" onClick={() => dispatch({ type: 'RESET_DEMO' })}>
              <RotateCcw className="w-4 h-4 inline mr-1" strokeWidth={1.5} aria-hidden="true" />
              {t.demo.resetDemo}
            </Button>
            <IconButton aria-label="Close demo panel" onClick={onClose}>
              <X className="w-5 h-5" strokeWidth={1.5} />
            </IconButton>
          </div>
        </div>

        {/* 2-minute demo guide inside the drawer */}
        <div className="bg-surface border border-border rounded-card p-3 space-y-1">
          <p className="text-caption font-semibold text-forest">{t.demo.guideTitle}</p>
          <p className="text-caption text-ink">{t.demo.guideBody}</p>
        </div>

        {/* Quick environment toggles */}
        <div className="space-y-3 pb-3 border-b border-border">
          <div className="space-y-1">
            <p className="text-caption font-medium text-ink">{t.demo.vehicleProfileLabel}</p>
            <SegmentedControl
              ariaLabel={t.demo.vehicleProfileLabel}
              size="sm"
              value={profileVal}
              onChange={(val) => dispatch({ type: 'SET_VEHICLE_PROFILE', profile: val })}
              options={[
                { value: 'nexon', label: t.demo.profileNexon },
                { value: 'fleet', label: t.demo.profileFleet },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <p className="text-caption font-medium text-ink">{t.demo.ambientTempLabel}</p>
              <SegmentedControl
                ariaLabel={t.demo.ambientTempLabel}
                size="sm"
                value={String(state.ambientC)}
                onChange={(val) => dispatch({ type: 'SET_AMBIENT_TEMP', ambientC: Number(val) })}
                options={[
                  { value: '28', label: '28°C' },
                  { value: '42', label: '42°C' },
                  { value: '44', label: '44°C' },
                ]}
              />
            </div>

            <div className="space-y-1">
              <p className="text-caption font-medium text-ink">{t.live.demoSpeedLabel}</p>
              <SegmentedControl
                ariaLabel={t.live.demoSpeedLabel}
                size="sm"
                value={String(state.session.speedScale)}
                onChange={(val) =>
                  dispatch({
                    type: 'SET_SPEED_SCALE',
                    speedScale: Number(val) as 1 | 5 | 20,
                  })
                }
                options={[
                  { value: '1', label: '1×' },
                  { value: '5', label: '5×' },
                  { value: '20', label: '20×' },
                ]}
              />
            </div>
          </div>
        </div>

        <SegmentedControl
          ariaLabel="Presenter sections"
          size="sm"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { value: 'scenarios', label: '10 Scenarios' },
            { value: 'beforeAfter', label: 'Before/After' },
            { value: 'rams', label: '10 Principles' },
          ]}
        />

        <div className="flex-1 overflow-y-auto">
          {activeTab === 'scenarios' && (
            <ScenarioDrawer
              activeScenario={state.scenario}
              onTrigger={(id) => {
                dispatch({ type: 'TRIGGER_SCENARIO', scenario: id });
                onClose();
              }}
            />
          )}
          {activeTab === 'beforeAfter' && <BeforeAfterToggle />}
          {activeTab === 'rams' && <RamsChecklist currentScreen={state.route} />}
        </div>
      </aside>
    </div>
  );
};
