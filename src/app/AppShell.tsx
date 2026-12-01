import React, { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useAppState } from '../state/AppContext';
import { useT } from '../i18n/useT';
import { BottomNav } from '../components/BottomNav';
import { PresenterPanel } from '../components/PresenterPanel';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const state = useAppState();
  const { t } = useT();
  const [demoOpen, setDemoOpen] = useState(false);

  const showBottomNav =
    state.route === 'home' ||
    state.route === 'live' ||
    state.route === 'receipts' ||
    state.route === 'help';

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center sm:p-6">
      {/* Centred phone-width app shell alone on screen */}
      <div className="w-full sm:max-w-[420px] h-dvh sm:min-h-[820px] sm:h-[820px] bg-bg sm:border sm:border-border sm:rounded-card flex flex-col overflow-hidden print-only-full">
        {children}
        {showBottomNav && <BottomNav />}
      </div>

      {/* Small "Demo" button (bottom-right on desktop) to open presenter drawer */}
      <button
        type="button"
        onClick={() => setDemoOpen(true)}
        className="hidden lg:inline-flex items-center gap-1.5 fixed bottom-5 right-5 px-3.5 min-h-[40px] rounded-control bg-bg border border-border text-caption font-medium text-ink hover:bg-surface shadow-sheet no-print"
      >
        <SlidersHorizontal className="w-4 h-4 text-forest" strokeWidth={1.5} aria-hidden="true" />
        <span>{t.demo.demoBtn}</span>
      </button>

      <PresenterPanel open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
};
