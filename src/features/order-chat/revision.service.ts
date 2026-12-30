import { api } from '@/lib/api';

/**
 * The 7-day service warranty: a finished order goes back to the worker to be
 * put right, at no new charge. The backend decides whether it still may
 * (service-revision/revision-window.ts); this only sends the ask.
 */
export const revisionService = {
  async request(orderId: string, issueDescription: string): Promise<void> {
    await api.post('/service-revision', { orderId, issueDescription });
  },
};
