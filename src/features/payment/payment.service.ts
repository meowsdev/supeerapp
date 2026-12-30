import { api } from '@/lib/api';
import { type PickedImage, uploadImage } from '@/lib/image-upload';
import type {
  ManualPaymentProof,
  ManualPaymentStatus,
  MyManualPayment,
  OnlinePaymentStatus,
} from './payment.types';

/**
 * The same endpoints master-web calls, nothing of its own: the office's bKash
 * send money (`/manual-payments`) and the SSLCommerz gateway beside it
 * (`/payment-gateway`). Every rule about what may be paid lives on the server.
 */
export const paymentService = {
  /** The company's bKash Personal number, shown wherever someone is about to pay. */
  async bkashNumber(): Promise<string> {
    const { data } = await api.get<{ bkashNumber: string }>('/manual-payments/bkash-number');
    return data.bkashNumber;
  },

  /** The screenshot of the send money, by its local uri as React Native sends files. */
  uploadScreenshot: (picture: PickedImage) => uploadImage('/uploads/payment-proof', picture),

  /** Send the proof. Nothing is paid until the office approves it. */
  async submitProof(proof: ManualPaymentProof): Promise<{ id: string; status: ManualPaymentStatus }> {
    const { data } = await api.post<{ id: string; status: ManualPaymentStatus }>(
      '/manual-payments',
      proof
    );
    return data;
  },

  /** My own payments; with an order id, only that order's. */
  async myPayments(orderId?: string): Promise<MyManualPayment[]> {
    const { data } = await api.get<MyManualPayment[]>('/manual-payments/mine', {
      params: orderId ? { orderId } : undefined,
    });
    return data;
  },

  /** False until the office has set the gateway's credentials: no online option is offered then. */
  async isGatewayOn(): Promise<boolean> {
    const { data } = await api.get<{ isOn: boolean }>('/payment-gateway/status');
    return data.isOn;
  },

  /** Starts one online payment and answers with the page the payer is sent to. */
  async startOnline(orderId: string, amount: number): Promise<{ tranId: string; gatewayUrl: string }> {
    const { data } = await api.post<{ tranId: string; gatewayUrl: string }>(
      `/payment-gateway/orders/${orderId}/start`,
      { amount }
    );
    return data;
  },

  /** How one attempt ended. The gateway tells the backend; this only reads it. */
  async onlineStatus(tranId: string): Promise<OnlinePaymentStatus> {
    const { data } = await api.get<OnlinePaymentStatus>(`/payment-gateway/payments/${tranId}`);
    return data;
  },
};
