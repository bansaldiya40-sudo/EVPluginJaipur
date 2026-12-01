import React, { useState } from 'react';
import { CheckCircle, Download, Share2 } from 'lucide-react';
import { Receipt } from '../state/types';
import { useT } from '../i18n/useT';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { SourceBadge } from './ui/SourceBadge';

interface ReceiptViewProps {
  receipt: Receipt;
  onBackToDiscover: () => void;
}

export const ReceiptView: React.FC<ReceiptViewProps> = ({ receipt, onBackToDiscover }) => {
  const { t, lang } = useT();
  const [sharedNotice, setSharedNotice] = useState(false);

  const stationName = lang === 'hi' ? receipt.stationNameHi : receipt.stationName;
  const dateLabel = lang === 'hi' ? receipt.dateLabelHi : receipt.dateLabel;

  return (
    <div className="space-y-4">
      <Card className="space-y-4 print-only-full">
        <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
          <div>
            <div className="flex items-center gap-1.5 text-status-ok mb-1">
              <CheckCircle className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-caption font-medium">{t.receipt.title}</span>
            </div>
            <h2 className="text-h1 text-ink tabular-nums">₹{receipt.totalINR}</h2>
          </div>
          <span className="text-caption text-muted tabular-nums">{receipt.receiptNumber}</span>
        </div>

        <dl className="space-y-2 text-caption">
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{t.receipt.dateTime}</dt>
            <dd className="text-ink font-medium">{dateLabel}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{t.receipt.station}</dt>
            <dd className="text-ink font-medium text-right">{stationName}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{t.receipt.charger}</dt>
            <dd className="text-ink">
              {receipt.chargerLabel} · {receipt.connector}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{t.receipt.vehicle}</dt>
            <dd className="text-ink">{receipt.vehicleName}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{t.receipt.batteryRange}</dt>
            <dd className="text-ink tabular-nums">
              {receipt.startPercent}% → {receipt.endPercent}%
            </dd>
          </div>
          <div className="flex justify-between gap-2 pt-2 border-t border-border">
            <dt className="text-muted">{t.receipt.energyDelivered}</dt>
            <dd className="text-ink font-medium tabular-nums">{receipt.energyKWh} kWh</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{t.receipt.rate}</dt>
            <dd className="text-ink tabular-nums">₹{receipt.ratePerKWh.toFixed(2)}/kWh</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{t.receipt.taxes}</dt>
            <dd className="text-ink">{t.receipt.taxesIncluded}</dd>
          </div>
          <div className="flex justify-between gap-2 pt-2 border-t border-border text-body font-semibold">
            <dt className="text-ink">{t.receipt.totalPaid}</dt>
            <dd className="text-ink tabular-nums">₹{receipt.totalINR}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted">{t.receipt.paymentMethod}</dt>
            <dd className="text-ink">{receipt.paymentMasked}</dd>
          </div>
        </dl>

        <div className="bg-surface border border-border rounded-control p-3 flex items-center justify-between gap-2">
          <div>
            <p className="text-caption text-muted">{t.receipt.co2Avoided}</p>
            <p className="text-body font-semibold text-forest tabular-nums">
              {receipt.co2AvoidedKg} kg CO₂
            </p>
          </div>
          <SourceBadge source="estimate" />
        </div>

        <p className="text-caption text-muted text-center pt-1">{t.receipt.demoFooter}</p>
      </Card>

      {sharedNotice && (
        <p className="text-caption text-forest text-center" role="status">
          {t.station.shareCopied}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2.5 no-print">
        <Button variant="secondary" fullWidth onClick={() => window.print()}>
          <Download className="w-4 h-4 inline mr-1.5" strokeWidth={1.5} aria-hidden="true" />
          {t.receipt.downloadPdf}
        </Button>
        <Button variant="secondary" fullWidth onClick={() => setSharedNotice(true)}>
          <Share2 className="w-4 h-4 inline mr-1.5" strokeWidth={1.5} aria-hidden="true" />
          {t.receipt.share}
        </Button>
      </div>

      <div className="no-print">
        <Button variant="primary" fullWidth onClick={onBackToDiscover}>
          {t.receipt.backToDiscover}
        </Button>
      </div>
    </div>
  );
};
