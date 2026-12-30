import * as WebBrowser from 'expo-web-browser';
import { paymentService } from './payment.service';
import type { OnlinePaymentStatus } from './payment.types';

/** How long to keep asking the backend after the payment page closes, and how often. */
const POLL_TRIES = 10;
const POLL_EVERY_MS = 1500;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * One trip to the gateway, the way a phone has to make it.
 *
 * On the web the browser itself is sent to the gateway and comes back on the
 * site's own address. A phone cannot be sent anywhere: the payment page opens
 * in a browser on top of the app, and the gateway's answer reaches the
 * **backend**, never this screen. So when the page closes the app asks the
 * backend how that attempt ended — which is the only answer that counts
 * anyway (docs/online-payment.md).
 *
 * Closing the page early is not a failure: the attempt stays INITIATED and
 * the office can see it, exactly as on the web.
 *
 * Every online payment in the app goes through here: an order's due, and a
 * digital order's Accept & Pay, which start differently and end the same.
 */
export async function payAtGateway(
  start: () => Promise<{ tranId: string; gatewayUrl: string }>
): Promise<OnlinePaymentStatus> {
  const { tranId, gatewayUrl } = await start();
  await WebBrowser.openBrowserAsync(gatewayUrl);

  for (let tries = 0; tries < POLL_TRIES; tries += 1) {
    const status = await paymentService.onlineStatus(tranId);
    if (status.status !== 'INITIATED') return status;
    await wait(POLL_EVERY_MS);
  }
  return paymentService.onlineStatus(tranId);
}
