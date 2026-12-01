import React from 'react';
import { Tariff } from '../state/types';
import { useT } from '../i18n/useT';
import { Card } from './ui/Card';
import { SourceBadge } from './ui/SourceBadge';
import { SegmentedControl } from './ui/SegmentedControl';

interface CostBreakdownProps {
  tariff: Tariff;
  ratePerKWh: number;
  startPercent: number;
  targetPercent: number;
  estimatedEnergyKWh: number;
  estimatedCostINR: number;
  maxSpendINR: number | null;
  onChangeMaxSpend: (cap: number | null) => void;
  embedded?: boolean;
}

export const CostBreakdown: React.FC<CostBreakdownProps> = ({
  tariff,
  ratePerKWh,
  startPercent,
  targetPercent,
  estimatedEnergyKWh,
  estimatedCostINR,
  maxSpendINR,
  onChangeMaxSpend,
  embedded = false,
}) => {
  const { t, fmt } = useT();

  const capValue = maxSpendINR === null ? 'none' : String(maxSpendINR);

  const inner = (
    <div className="space-y-3">
      {!embedded && (
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-h2 text-ink">{t.pay.costTitle}</h2>
          <SourceBadge source="estimate" />
        </div>
      )}

      <dl className="divide-y divide-border text-body">
        <div className="py-2 flex items-center justify-between gap-2">
          <dt className="text-muted text-caption">{t.pay.energyRateLabel}</dt>
          <dd className="font-medium text-ink tabular-nums">
            {fmt(t.pay.energyRateValue, { rate: ratePerKWh.toFixed(2) })}
          </dd>
        </div>

        <div className="py-2 flex items-start justify-between gap-3">
          <dt className="text-muted text-caption shrink-0">{t.pay.idleFeeLabel}</dt>
          <dd className="text-caption text-ink text-right">
            {fmt(t.pay.idleFeeValue, {
              fee: tariff.idleFeePerMinINR,
              grace: tariff.idleGraceMin,
            })}
          </dd>
        </div>

        <div className="py-2 flex items-center justify-between gap-2">
          <dt className="text-muted text-caption">
            {fmt(t.pay.estEnergyLabel, { from: startPercent, to: targetPercent })}
          </dt>
          <dd className="font-medium text-ink tabular-nums">
            {fmt(t.pay.estEnergyValue, { kwh: estimatedEnergyKWh.toFixed(1) })}
          </dd>
        </div>

        <div className="py-2 flex items-start justify-between gap-2">
          <div>
            <dt className="text-ink font-medium">{t.pay.estTotalLabel}</dt>
            <p className="text-caption text-muted">{t.pay.estTotalNote}</p>
          </div>
          <dd className="text-h2 text-ink tabular-nums">
            {fmt(t.pay.estTotalValue, { cost: estimatedCostINR.toFixed(2) })}
          </dd>
        </div>

        <div className="py-2 flex items-center justify-between gap-2">
          <dt className="text-muted text-caption">{t.pay.taxesLabel}</dt>
          <dd className="text-caption text-ink">{t.pay.taxesValue}</dd>
        </div>

        <div className="py-2 flex items-center justify-between gap-2">
          <dt className="text-muted text-caption">{t.pay.hiddenChargesLabel}</dt>
          <dd className="text-caption font-medium text-status-ok">{t.pay.hiddenChargesValue}</dd>
        </div>
      </dl>

      <p className="text-caption font-medium text-forest">{t.pay.payOnlyLine}</p>

      <div className="pt-1 space-y-1.5">
        <p className="text-caption font-medium text-ink">{t.pay.maxSpendLabel}</p>
        <SegmentedControl
          ariaLabel={t.pay.maxSpendLabel}
          size="sm"
          value={capValue}
          onChange={(val) => onChangeMaxSpend(val === 'none' ? null : Number(val))}
          options={[
            { value: '300', label: '₹300' },
            { value: '500', label: '₹500' },
            { value: '800', label: '₹800' },
            { value: 'none', label: t.pay.maxSpendNoLimit },
          ]}
        />
      </div>
    </div>
  );

  if (embedded) return inner;
  return <Card>{inner}</Card>;
};
