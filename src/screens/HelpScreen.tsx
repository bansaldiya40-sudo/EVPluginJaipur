import React, { useState } from 'react';
import { Phone, RotateCcw } from 'lucide-react';
import { useAppContext } from '../state/AppContext';
import { useT } from '../i18n/useT';
import { TopBar } from '../components/TopBar';
import { Card } from '../components/ui/Card';
import { SourceBadge } from '../components/ui/SourceBadge';
import { Button } from '../components/ui/Button';
import { ScenarioDrawer } from '../components/ScenarioDrawer';

export const HelpScreen: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { t } = useT();
  const [showMobileScenarios, setShowMobileScenarios] = useState(false);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar />

      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <section className="space-y-2">
          <h1 className="text-h1 text-ink">{t.help.title}</h1>
          <p className="text-body text-muted">{t.help.intro}</p>
        </section>

        <Card className="space-y-3">
          <h2 className="text-h2 text-ink">{t.help.badgesTitle}</h2>

          <div className="space-y-2.5 text-caption">
            <div className="space-y-1">
              <SourceBadge source="live" />
              <p className="text-ink">{t.help.badgeLiveDesc}</p>
            </div>
            <div className="space-y-1">
              <SourceBadge source="reported" />
              <p className="text-ink">{t.help.badgeReportedDesc}</p>
            </div>
            <div className="space-y-1">
              <SourceBadge source="estimate" />
              <p className="text-ink">{t.help.badgeEstimateDesc}</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-2">
          <h2 className="text-h2 text-ink">{t.help.tariffTitle}</h2>
          <p className="text-caption text-ink">{t.help.tariffBody}</p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-forest" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="text-h2 text-ink">{t.help.emergencyTitle}</h2>
          </div>
          <p className="text-caption text-ink">{t.help.emergencyBody}</p>
        </Card>

        {/* Mobile/tablet fallback for presenter scenarios & reset */}
        <section className="lg:hidden space-y-3 pt-2 border-t border-border">
          <div className="flex items-center justify-between gap-2">
            <Button
              variant="secondary"
              onClick={() => setShowMobileScenarios((v) => !v)}
            >
              {t.demo.scenariosTitle}
            </Button>
            <Button
              variant="secondary"
              onClick={() => dispatch({ type: 'RESET_DEMO' })}
            >
              <RotateCcw className="w-4 h-4 inline mr-1" strokeWidth={1.5} aria-hidden="true" />
              {t.demo.resetDemo}
            </Button>
          </div>
          {showMobileScenarios && (
            <ScenarioDrawer
              activeScenario={state.scenario}
              onTrigger={(id) => dispatch({ type: 'TRIGGER_SCENARIO', scenario: id })}
            />
          )}
        </section>

        <footer className="pt-2 text-center text-caption text-muted">
          {t.demoDataNote}
        </footer>
      </main>
    </div>
  );
};
