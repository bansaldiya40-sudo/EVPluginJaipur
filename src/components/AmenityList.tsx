import React from 'react';
import { Check, Coffee, HelpCircle, Snowflake, Sun, Bath, X } from 'lucide-react';
import { AmenityInfo, AmenityKey } from '../state/types';
import { useT } from '../i18n/useT';

interface AmenityListProps {
  amenities: Record<AmenityKey, AmenityInfo>;
}

export const AmenityList: React.FC<AmenityListProps> = ({ amenities }) => {
  const { t, fmt } = useT();

  const meta: { key: AmenityKey; label: string; Icon: React.ElementType }[] = [
    { key: 'shade', label: t.station.amenityShade, Icon: Sun },
    { key: 'restrooms', label: t.station.amenityRestrooms, Icon: Bath },
    { key: 'cafe', label: t.station.amenityCafe, Icon: Coffee },
    { key: 'acLounge', label: t.station.amenityAcLounge, Icon: Snowflake },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {meta.map(({ key, label, Icon }) => {
        const info = amenities[key];
        return (
          <div
            key={key}
            className="p-3 rounded-card border border-border bg-bg space-y-1"
          >
            <div className="flex items-center gap-2 text-body font-medium text-ink">
              <Icon className="w-4 h-4 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span className="truncate">{label}</span>
            </div>

            {info.state === 'confirmed' && (
              <p className="inline-flex items-center gap-1 text-caption text-status-ok">
                <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>
                  {fmt(t.station.amenityConfirmed, { date: info.verifiedDate ?? 'Nov' })}
                </span>
              </p>
            )}

            {info.state === 'unavailable' && (
              <p className="inline-flex items-center gap-1 text-caption text-muted">
                <X className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{t.station.amenityUnavailable}</span>
              </p>
            )}

            {info.state === 'unverified' && (
              <p className="inline-flex items-center gap-1 text-caption text-status-warn">
                <HelpCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{t.station.amenityUnverified}</span>
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};
