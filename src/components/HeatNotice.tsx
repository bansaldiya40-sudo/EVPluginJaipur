import React from 'react';
import { Thermometer } from 'lucide-react';
import { adjustedChargeTime } from '../logic/adjustedChargeTime';
import { useT } from '../i18n/useT';
import { Banner } from './ui/Banner';
import { Button } from './ui/Button';
import { SourceBadge } from './ui/SourceBadge';

interface HeatNoticeProps {
  ambientC: number;
  baseMinutes: number;
  targetPercent: number;
  onSeeShaded?: () => void;
  onSetTarget70?: () => void;
}

export const HeatNotice: React.FC<HeatNoticeProps> = ({
  ambientC,
  baseMinutes,
  targetPercent,
  onSeeShaded,
  onSetTarget70,
}) => {
  const { t, fmt } = useT();
  const heat = adjustedChargeTime(baseMinutes, ambientC);

  if (!heat.isHeatAffected) return null;

  const savedMin = Math.max(4, Math.round(heat.adjustedMinutes * 0.22));

  return (
    <Banner
      tone="warning"
      title={fmt(t.heat.bannerTitle, { temp: ambientC })}
      actions={
        <>
          {onSeeShaded && (
            <Button variant="secondary" onClick={onSeeShaded}>
              {t.heat.seeShadedAction}
            </Button>
          )}
          {onSetTarget70 && targetPercent > 70 && (
            <Button variant="secondary" onClick={onSetTarget70}>
              {fmt(t.heat.chargeTo70Action, { min: savedMin })}
            </Button>
          )}
        </>
      }
    >
      <div className="flex items-center gap-2 mb-1">
        <Thermometer className="w-4 h-4 text-status-warn shrink-0" strokeWidth={1.5} aria-hidden="true" />
        <SourceBadge source="estimate" />
      </div>
      <p>
        {fmt(t.heat.bannerBody, {
          base: heat.baseMinutes,
          adj: heat.adjustedMinutes,
        })}
      </p>
      <p className="text-muted">{t.heat.honestyLine}</p>
      {targetPercent <= 70 && (
        <p className="font-medium text-forest pt-1">
          {fmt(t.heat.chargeTo70Applied, { min: savedMin })}
        </p>
      )}
    </Banner>
  );
};
