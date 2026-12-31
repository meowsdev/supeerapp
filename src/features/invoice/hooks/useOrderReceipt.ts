import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { extraChargeService } from '@/features/order-chat/extra-charge.service';
import { quoteService } from '@/features/order-chat/quote.service';
import { ordersService } from '@/features/orders/orders.service';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { invoiceFromOrder } from '../invoice';
import { invoiceMemoHtml } from '../invoice-html';

/**
 * The receipt of one finished order, made the moment it is asked for: the order, the price that
 * was accepted and the extra charges that were approved are read (through the same react-query
 * keys the order's chat uses, so an order just looked at costs no request), turned into the web's
 * own invoice page, printed to a PDF and handed to the phone's share sheet.
 *
 * Nothing is stored, exactly as on master-web: asking twice builds it twice, and it is always the
 * order as it stands now.
 *
 * **expo-print and expo-sharing are loaded at the tap, never at the top of this file.** They are
 * native modules, and this hook sits in the Orders tab's module graph: imported at the top, a
 * build whose runtime does not carry them fails while the module is being evaluated, and the
 * whole Orders tab goes down with it — live list included, not just the button (2026-12-31).
 */
/**
 * The two native modules, or null on a build that cannot print: one whose runtime does not carry
 * them, and one whose bundle was made before they were installed. The two fail with different
 * words, so the failure itself is the answer and the message is never read.
 */
async function loadPrinting() {
  try {
    const [Print, Sharing, FileSystem] = await Promise.all([
      import('expo-print'),
      import('expo-sharing'),
      import('expo-file-system'),
    ]);
    return { Print, Sharing, FileSystem };
  } catch {
    return null;
  }
}

/**
 * The PDF under a name the person can read. `printToFileAsync` names its file with a bare uuid,
 * and this paper is sent on to an office, where `6bb41245-….pdf` says nothing: it is renamed to
 * the order's own reference, which is the title the web's printed invoice carries too.
 */
async function nameAfterOrder(
  FileSystem: typeof import('expo-file-system'),
  uri: string,
  referenceCode: string
): Promise<string> {
  try {
    const printed = new FileSystem.File(uri);
    // Asking twice must not fail on the file left behind by the first time.
    await printed.move(new FileSystem.File(FileSystem.Paths.cache, `supeer-${referenceCode}.pdf`), {
      overwrite: true,
    });
    return printed.uri;
  } catch {
    // A rename is a courtesy, never a reason to lose the receipt that was just made.
    return uri;
  }
}

export function useOrderReceipt(orderId: string) {
  const queryClient = useQueryClient();
  const [isBusy, setIsBusy] = useState(false);

  const share = async () => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      // Loaded here, at the tap. Whether the module is missing from the native runtime or from an
      // older bundle, the failure means one thing — this build cannot print — so it is caught on
      // its own rather than guessed at from the message, which differs between the two.
      const printing = await loadPrinting();
      if (!printing) {
        toast.error('This app needs an update to make the receipt');
        return;
      }
      const { Print, Sharing, FileSystem } = printing;

      const [order, quotes, extraCharges] = await Promise.all([
        queryClient.fetchQuery({
          queryKey: queryKeys.orders.detail(orderId),
          queryFn: () => ordersService.full(orderId),
        }),
        queryClient.fetchQuery({
          queryKey: queryKeys.orders.quotes(orderId),
          queryFn: () => quoteService.list(orderId),
        }),
        queryClient.fetchQuery({
          queryKey: queryKeys.orders.extraCharges(orderId),
          queryFn: () => extraChargeService.list(orderId),
        }),
      ]);

      const html = invoiceMemoHtml(invoiceFromOrder(order, quotes, extraCharges));
      const printed = await Print.printToFileAsync({ html });
      const uri = await nameAfterOrder(FileSystem, printed.uri, order.referenceCode);

      // Sharing is the one way a phone gives a file to the person: save it, mail it, print it.
      // Where it cannot (a device with nothing to share to), the PDF is still written.
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
      } else {
        toast.info('The receipt was saved on this phone');
      }
    } catch (error) {
      toast.error(toApiFailure(error).message);
    } finally {
      setIsBusy(false);
    }
  };

  return { share, isBusy };
}
