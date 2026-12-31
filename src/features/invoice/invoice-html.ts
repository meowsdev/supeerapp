import { paymentMethodLabel } from '@/lib/payment-labels';
import { BRAND_NAME, BRAND_TAGLINE, type InvoiceLine, type InvoiceMemo } from './invoice';
import { BRAND_FULL_LOGO_SVG } from './brand-logo';
import { PAGE_STYLE } from './invoice-style';

/*
 * The receipt as one printable page. This is master-web's `invoiceMemoHtml` (lib/quotation-pdf.ts)
 * ported word for word, so the paper a client gets from the phone is the paper they get from the
 * web. Two things the web page needs and a phone does not, and they are left out: the "Download
 * PDF / Print" button and the script that calls `window.print()` — here expo-print turns this HTML
 * into the PDF itself.
 *
 * Every value is escaped: names, addresses and item labels are typed by people.
 */

const escapeHtml = (value: string | number | null | undefined) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Only http(s) image addresses go into the page. */
const safeImageUrl = (url: string | null | undefined) =>
  url && /^https?:\/\//i.test(url) ? url : null;

const money = (amount: number) =>
  `৳${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const printDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

const rowsHtml = (lines: InvoiceLine[], startAt: number) =>
  lines
    .map(
      (line, index) => `
        <tr>
          <td class="num muted">${startAt + index}</td>
          <td><div class="item-name">${escapeHtml(line.label)}</div>${line.detail ? `<div class="muted small">${escapeHtml(line.detail)}</div>` : ''}</td>
          <td class="right">${escapeHtml(line.quantity)}</td>
          <td class="right">${escapeHtml(money(line.unitPrice))}</td>
          <td class="right">${escapeHtml(money(line.amount))}</td>
        </tr>`
    )
    .join('');

/** The main job, then each approved extra charge under its own small heading, in one table. */
function extraRowsHtml(invoice: InvoiceMemo): string {
  let lineNumber = invoice.baseLines.length + 1;
  return invoice.extras
    .map((extra, index) => {
      const heading = `<tr class="group-row"><td></td><td colspan="4">Extra charge ${index + 1} · ${escapeHtml(printDate(extra.at))}</td></tr>`;
      const html = `${heading}${rowsHtml(extra.lines, lineNumber)}`;
      lineNumber += extra.lines.length;
      return html;
    })
    .join('');
}

/** What was paid and when, under the stamp. */
function payLinesHtml(invoice: InvoiceMemo): string {
  const lines = [
    ...invoice.advances.map(
      (advance) =>
        `Advance ${escapeHtml(money(advance.amount))} · ${escapeHtml(paymentMethodLabel(advance.method))}, ${escapeHtml(printDate(advance.at))}`
    ),
    invoice.paidAtCompletion > 0
      ? `On completion ${escapeHtml(money(invoice.paidAtCompletion))}${invoice.paymentMode ? ` · ${escapeHtml(paymentMethodLabel(invoice.paymentMode))}` : ''}`
      : '',
    invoice.tip > 0 ? `Tip ${escapeHtml(money(invoice.tip))} (outside the bill)` : '',
  ].filter(Boolean);

  if (lines.length === 0) return '';
  return `<div class="pay-lines">${lines.map((line) => `<div>${line}</div>`).join('')}</div>`;
}

const fact = (label: string, value: string) =>
  `<div><div class="label">${escapeHtml(label)}</div><div class="fact-value">${escapeHtml(value)}</div></div>`;

export function invoiceMemoHtml(invoice: InvoiceMemo): string {
  const photo = safeImageUrl(invoice.partner.photo);
  const paidTotal = Math.max(0, invoice.grandTotal - invoice.due);

  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(invoice.code)} - Invoice</title>
<style>${PAGE_STYLE}</style>
</head>
<body>
  <div class="inv">
    <header class="inv-top">
      <div class="seller">
        ${photo ? `<img class="seller-photo" src="${escapeHtml(photo)}" alt="" />` : `<div class="seller-initial">${escapeHtml(invoice.partner.name.charAt(0).toUpperCase())}</div>`}
        <div>
          <div class="seller-name">${escapeHtml(invoice.partner.name)}</div>
          <div>Service partner</div>
          ${invoice.partner.phone ? `<div>${escapeHtml(invoice.partner.phone)}</div>` : ''}
        </div>
      </div>
      <div class="inv-title-box">
        <h1 class="inv-heading">Invoice</h1>
        <div class="inv-number">${escapeHtml(invoice.code)}</div>
      </div>
    </header>

    <section class="facts">
      ${fact('Invoice date', printDate(invoice.generatedAt))}
      ${fact('Completed', invoice.completedAt ? printDate(invoice.completedAt) : '—')}
      ${fact('Order', invoice.code)}
      ${fact('Amount', money(invoice.grandTotal))}
    </section>

    <section class="parties">
      <div>
        <div class="label">Billed to</div>
        <div class="party-name">${escapeHtml(invoice.client.name)}</div>
        ${invoice.client.phone ? `<div class="party-line">${escapeHtml(invoice.client.phone)}</div>` : ''}
        ${invoice.client.address ? `<div class="party-line">${escapeHtml(invoice.client.address)}</div>` : ''}
      </div>
      <div>
        <div class="label">Service</div>
        <div class="party-name">${escapeHtml(invoice.serviceName || 'Service')}</div>
        ${invoice.specialistName ? `<div class="party-line">Specialist: ${escapeHtml(invoice.specialistName)}</div>` : ''}
      </div>
    </section>

    <table>
      <thead>
        <tr><th class="num">#</th><th>Description</th><th class="right">Qty</th><th class="right">Rate</th><th class="right">Total</th></tr>
      </thead>
      <tbody>${rowsHtml(invoice.baseLines, 1)}${extraRowsHtml(invoice)}</tbody>
    </table>

    <section class="bottom">
      <div class="stamp-area">
        ${invoice.due > 0 ? '<span class="stamp due">DUE</span>' : '<span class="stamp paid">PAID</span>'}
        ${payLinesHtml(invoice)}
      </div>
      <div class="sums">
        <div><span class="muted">The work itself</span><span>${escapeHtml(money(invoice.baseTotal))}</span></div>
        ${invoice.extras.length > 0 ? `<div><span class="muted">Extra charges</span><span>${escapeHtml(money(invoice.extrasTotal))}</span></div>` : ''}
        ${invoice.adjustment !== 0 ? `<div><span class="muted">Adjustment (price change / discount)</span><span>${invoice.adjustment < 0 ? '−' : '+'}${escapeHtml(money(Math.abs(invoice.adjustment)))}</span></div>` : ''}
        <div class="total"><span>Total</span><span>${escapeHtml(money(invoice.grandTotal))}</span></div>
        <div><span class="muted">Paid</span><span>${escapeHtml(money(paidTotal))}</span></div>
        <div class="balance"><span>Due</span><span>${escapeHtml(money(invoice.due))}</span></div>
      </div>
    </section>

    <footer class="inv-foot">
      <div>
        <div class="thanks">Thank you for taking our service.</div>
        <div class="fine">This invoice is issued by the service partner above. ${BRAND_NAME} is the platform that connected the client and the partner.</div>
      </div>
      <div class="signature">
        <div class="powered">Powered by:</div>
        <div class="full-logo">${BRAND_FULL_LOGO_SVG}</div>
        <div class="sign-rule"></div>
        <div class="sign-caption">${escapeHtml(BRAND_TAGLINE)}</div>
      </div>
    </footer>
  </div>
</body>
</html>`;
}
