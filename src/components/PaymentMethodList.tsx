import React from 'react';
import { Building2, Smartphone } from 'lucide-react';
import { VehicleProfile } from '../state/types';
import { useT } from '../i18n/useT';
import { Card } from './ui/Card';

interface PaymentMethodListProps {
  method: 'upi' | 'fleet' | null;
  upiId: string;
  vehicle: VehicleProfile;
  onSelectMethod: (method: 'upi' | 'fleet') => void;
  onChangeUpiId: (upiId: string) => void;
}

export const PaymentMethodList: React.FC<PaymentMethodListProps> = ({
  method,
  upiId,
  vehicle,
  onSelectMethod,
  onChangeUpiId,
}) => {
  const { t, fmt } = useT();

  const fleetCompany = vehicle.fleetCompany ?? 'Rajasthan Cabs Pvt Ltd';
  const fleetDriver = vehicle.driverName ?? 'राजेश कुमार';
  const fleetCredit = vehicle.fleetCreditINR ?? 42000;

  return (
    <div className="space-y-2.5">
      <div role="radiogroup" aria-label={t.pay.paymentMethodTitle} className="space-y-2.5">
        {/* Option 1: Pay with UPI */}
        <Card selected={method === 'upi'} padded={false}>
          <label className="flex items-start gap-3 p-4 cursor-pointer">
            <input
              type="radio"
              name="payment-method"
              checked={method === 'upi'}
              onChange={() => onSelectMethod('upi')}
              className="mt-1 w-4 h-4 accent-[#174D38]"
            />
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span className="text-body font-medium text-ink">{t.pay.upiTitle}</span>
              </div>
              <p className="text-caption text-muted">{t.pay.upiSubtitle}</p>
            </div>
          </label>

          {method === 'upi' && (
            <div className="px-4 pb-4 pt-1 border-t border-border">
              <label htmlFor="upi-id-input" className="block text-caption font-medium text-ink mb-1">
                {t.pay.upiIdLabel}
              </label>
              <input
                id="upi-id-input"
                type="text"
                value={upiId}
                onChange={(e) => onChangeUpiId(e.target.value)}
                placeholder={t.pay.upiPlaceholder}
                className="w-full h-[44px] px-3 rounded-control border border-border bg-bg text-body text-ink"
              />
            </div>
          )}
        </Card>

        {/* Option 2: Fleet account */}
        <Card selected={method === 'fleet'} padded={false}>
          <label className="flex items-start gap-3 p-4 cursor-pointer">
            <input
              type="radio"
              name="payment-method"
              checked={method === 'fleet'}
              onChange={() => onSelectMethod('fleet')}
              className="mt-1 w-4 h-4 accent-[#174D38]"
            />
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span className="text-body font-medium text-ink">{t.pay.fleetTitle}</span>
              </div>
              <p className="text-caption text-muted">
                {fmt(t.pay.fleetSubtitle, { company: fleetCompany, driver: fleetDriver })}
              </p>
              <p className="text-caption font-medium text-forest tabular-nums">
                {fmt(t.pay.fleetCredit, { credit: fleetCredit.toLocaleString('en-IN') })}
              </p>
            </div>
          </label>
        </Card>
      </div>
    </div>
  );
};
