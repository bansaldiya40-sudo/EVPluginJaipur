import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useAppContext } from '../state/AppContext';
import { useT } from '../i18n/useT';
import { LanguageSwitcher } from './LanguageSwitcher';

interface TopBarProps {
  showBack?: boolean;
  backDisabled?: boolean;
  backDisabledLabel?: string;
  onBack?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  showBack = false,
  backDisabled = false,
  backDisabledLabel,
  onBack,
}) => {
  const { state, navigateTo } = useAppContext();
  const { t } = useT();

  return (
    <header className="bg-bg px-6 shrink-0 no-print border-b border-border/60">
      <div className="h-[52px] flex items-center justify-between gap-2">
        {showBack ? (
          backDisabled ? (
            <span className="text-caption font-medium text-muted">
              {backDisabledLabel ?? t.nav.back}
            </span>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 min-h-[44px] -ml-2 px-2 rounded-control text-body font-medium text-ink hover:bg-surface"
            >
              <ArrowLeft className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
              <span>{t.nav.back}</span>
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={() => navigateTo('home', state.selectedStationId)}
            className="text-left min-h-[44px] flex items-center text-h2 tracking-[-0.01em]"
          >
            <span className="text-ink">{t.appName}</span>
            <span className="text-forest">{t.appNameCity}</span>
          </button>
        )}

        <LanguageSwitcher />
      </div>
    </header>
  );
};
