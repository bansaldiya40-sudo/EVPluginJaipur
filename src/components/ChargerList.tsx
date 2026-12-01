import React from 'react';
import { Charger, ConnectorType } from '../state/types';
import { ChargerRow } from './ChargerRow';

interface ChargerListProps {
  chargers: Charger[];
  vehicleConnectors: ConnectorType[];
  selectedChargerId: string | null;
  compatibleOnly: boolean;
  onSelectCharger: (charger: Charger) => void;
}

export const ChargerList: React.FC<ChargerListProps> = ({
  chargers,
  vehicleConnectors,
  selectedChargerId,
  compatibleOnly,
  onSelectCharger,
}) => {
  const visible = compatibleOnly
    ? chargers.filter((c) => vehicleConnectors.includes(c.connector))
    : chargers;

  return (
    <div className="space-y-2.5">
      {visible.map((c) => (
        <ChargerRow
          key={c.id}
          charger={c}
          compatible={vehicleConnectors.includes(c.connector)}
          selected={c.id === selectedChargerId}
          onSelect={onSelectCharger}
        />
      ))}
    </div>
  );
};
