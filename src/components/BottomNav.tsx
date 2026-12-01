import React from 'react';
import { Compass, HelpCircle, ReceiptIndianRupee, Zap } from 'lucide-react';
import { useAppContext } from '../state/AppContext';
import { useT } from '../i18n/useT';
import { Screen } from '../state/types';

export const BottomNav: React.FC = () => {
  const { state, navigateTo } = useAppContext();
  const { t } = useT();

  const activeTab: Screen =
    state.route === 'station' || state.route === 'pay' ? 'home' : state.route;

  const items: { id: Screen; label: string; Icon: React.ElementType }[] = [
    { id: 'home', label: t.nav.discover, Icon: Compass },
    { id: 'live', label: t.nav.charging, Icon: Zap },
    { id: 'receipts', label: t.nav.receipts, Icon: ReceiptIndianRupee },
    { id: 'help', label: t.nav.help, Icon: HelpCircle },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="h-[56px] bg-bg border-t border-border/50 grid grid-cols-4 shrink-0 no-print"
    >
      {items.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        const hasLiveSession = id === 'live' && state.session.status === 'charging';

        return (
          <button
            key={id}
            type="button"
            onClick={() => navigateTo(id)}
            aria-current={isActive ? 'page' : undefined}
            className={[
              'relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors duration-ui',
              isActive ? 'text-forest font-medium' : 'text-muted hover:text-ink',
            ].join(' ')}
          >
            <span className="relative">
              <Icon className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
              {hasLiveSession && (
                <span
                  className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-forest"
                  aria-label="Active charging"
                />
              )}
            </span>
            <span className="text-[12px] leading-[16px]">{label}</span>
          </button>
        );
      })}
    </nav>
  );
};
