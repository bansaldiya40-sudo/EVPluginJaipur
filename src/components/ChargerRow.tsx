import React from 'react';
import { Check, X } from 'lucide-react';
import { Charger } from '../state/types';
import { useT } from '../i18n/useT';
import { StatusBadge } from './ui/StatusBadge';
import { SourceBadge } from './ui/SourceBadge';
import { ConnectorBadge } from './ConnectorBadge';

interface ChargerRowProps {
  charger: Charger;
  compatible: boolean;
  selected: boolean;
  onSelect: (charger: Charger) => void;
}

export const ChargerRow: React.FC<ChargerRowProps> = ({
  charger,
  compatible,
  selected,
  onSelect,
}) => {
  const { t } = useT();

  return (
    <button
      type="button"
      onClick={() => onSelect(charger)}
      aria-pressed={selected}
      className={[
        'w-full text-left p-4 rounded-card border transition-colors duration-ui space-y-2.5',
        selected ? 'border-forest bg-surface' : 'border-border bg-bg hover:bg-surface/50',
      ].join(' ')}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-body font-semibold text-ink">{charger.label}</span>
        <div className="flex items-center gap-2">
          <ConnectorBadge connector={charger.connector} kW={charger.kW} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={charger.status} compact />
          <SourceBadge source={charger.source} />
        </div>

        <span
          className={[
            'inline-flex items-center gap-1 text-caption font-medium',
            compatible ? 'text-status-ok' : 'text-status-err',
          ].join(' ')}
        >
          {compatible ? (
            <Check className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          )}
          <span>{compatible ? t.station.compatible : t.station.notCompatible}</span>
        </span>
      </div>
    </button>
  );
};
