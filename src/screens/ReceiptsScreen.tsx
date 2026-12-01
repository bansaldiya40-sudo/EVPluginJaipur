import React, { useState } from 'react';
import { ChevronRight, Receipt as ReceiptIcon } from 'lucide-react';
import { useAppContext } from '../state/AppContext';
import { useT } from '../i18n/useT';
import { TopBar } from '../components/TopBar';
import { ReceiptView } from '../components/ReceiptView';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { SectionHeader } from '../components/ui/SectionHeader';

export const ReceiptsScreen: React.FC = () => {
  const { state, dispatch, navigateTo } = useAppContext();
  const { t, lang } = useT();
  const [selectedId, setSelectedId] = useState<string | null>(state.activeReceiptId);

  const activeReceipt =
    state.receipts.find((r) => r.id === (selectedId ?? state.activeReceiptId)) ?? null;

  if (activeReceipt && (selectedId !== null || state.activeReceiptId !== null)) {
    return (
      <div className="flex flex-col flex-1 min-h-0">
        <TopBar
          showBack
          onBack={() => {
            setSelectedId(null);
            dispatch({ type: 'VIEW_RECEIPT', receiptId: '' });
          }}
        />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <ReceiptView
            receipt={activeReceipt}
            onBackToDiscover={() => {
              setSelectedId(null);
              navigateTo('home', state.selectedStationId, true);
            }}
          />
          <footer className="pt-2 text-center text-caption text-muted">
            {t.demoDataNote}
          </footer>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <SectionHeader title={t.receipt.pastReceiptsTitle} />

        {state.receipts.length === 0 ? (
          <EmptyState
            icon={<ReceiptIcon className="w-8 h-8" strokeWidth={1.5} />}
            title={t.receipt.noReceiptsTitle}
            body={t.receipt.noReceiptsBody}
            actionLabel={t.receipt.startSessionCta}
            onAction={() => navigateTo('home')}
          />
        ) : (
          <div className="space-y-3">
            {state.receipts.map((r) => {
              const name = lang === 'hi' ? r.stationNameHi : r.stationName;
              const date = lang === 'hi' ? r.dateLabelHi : r.dateLabel;
              return (
                <Card key={r.id} padded={false}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    className="w-full text-left p-4 flex items-center justify-between gap-3 rounded-card hover:bg-surface/60"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-body font-semibold text-ink truncate">{name}</p>
                      <p className="text-caption text-muted">
                        {date} · {r.energyKWh} kWh · {r.chargerLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-h2 text-ink tabular-nums">₹{r.totalINR}</span>
                      <ChevronRight className="w-5 h-5 text-muted" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                  </button>
                </Card>
              );
            })}
          </div>
        )}

        <footer className="pt-2 text-center text-caption text-muted">
          {t.demoDataNote}
        </footer>
      </main>
    </div>
  );
};
