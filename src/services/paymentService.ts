import { ErrorCode } from '../state/types';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface PaymentAuthRequest {
  method: 'upi' | 'fleet';
  upiId?: string;
  maxSpendINR: number | null;
  shouldFail?: boolean;
  offline?: boolean;
}

export interface PaymentAuthResponse {
  ok: boolean;
  offlineQueued?: boolean;
  error?: ErrorCode;
  transactionRef?: string;
}

export const paymentService = {
  async authorisePayment(req: PaymentAuthRequest): Promise<PaymentAuthResponse> {
    await delay(1500);
    if (req.shouldFail && req.method === 'upi') {
      return { ok: false, error: 'UPI_FAILED' };
    }
    if (req.offline) {
      return {
        ok: true,
        offlineQueued: true,
        transactionRef: `OFFLINE-${Date.now().toString().slice(-6)}`,
      };
    }
    return {
      ok: true,
      offlineQueued: false,
      transactionRef: `EVJ-${Date.now().toString().slice(-6)}`,
    };
  },
};
