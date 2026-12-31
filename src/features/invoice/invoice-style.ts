/*
 * The receipt page's look, taken from master-web's memo and invoice styles (lib/quotation-pdf.ts):
 * black text on white, thin rules, plenty of space, and colour only for the brand mark and the
 * PAID / DUE stamp. It lives beside `invoice-html.ts` rather than inside it so the page itself
 * stays readable as a page.
 */
export const PAGE_STYLE = `
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; background: #fff; color: #202939; font-family: "Noto Sans Bengali", "Nirmala UI", system-ui, sans-serif; font-size: 13px; line-height: 1.45; }
  .muted { color: #697586; }
  .small { font-size: 11px; }
  table { width: 100%; border-collapse: collapse; }
  .right { text-align: right; white-space: nowrap; }
  .item-name { font-weight: 600; }
  .inv { padding: 0; }
  .inv-top { display: flex; justify-content: space-between; align-items: center; gap: 24px; }
  .seller { display: flex; align-items: center; gap: 14px; min-width: 0; font-size: 12.5px; color: #697586; line-height: 1.6; }
  .seller-photo { width: 56px; height: 56px; flex-shrink: 0; border-radius: 50%; object-fit: cover; border: 1px solid #E5E5E5; }
  .seller-initial { width: 56px; height: 56px; flex-shrink: 0; border-radius: 50%; background: #F7F5F3; border: 1px solid #E5E5E5; color: #202939; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 700; }
  .seller-name { color: #202939; font-size: 16px; font-weight: 700; }
  .inv-title-box { text-align: right; flex-shrink: 0; }
  .inv-heading { margin: 0; font-size: 30px; font-weight: 700; letter-spacing: -0.5px; line-height: 1.1; }
  .inv-number { margin-top: 4px; color: #697586; font-size: 14px; }
  .facts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin: 36px 0 28px; }
  .label { font-size: 10.5px; font-weight: 600; letter-spacing: 0.8px; text-transform: uppercase; color: #697586; margin-bottom: 4px; }
  .fact-value { font-weight: 600; }
  .parties { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px; padding: 20px 0; border-top: 1px solid #E5E5E5; border-bottom: 1px solid #E5E5E5; }
  .party-name { font-size: 14px; font-weight: 700; margin-bottom: 2px; }
  .party-line { color: #4b5565; font-size: 12.5px; }
  .inv table { margin-top: 28px; }
  .inv th { text-align: left; font-size: 10.5px; font-weight: 600; letter-spacing: 0.8px; text-transform: uppercase; color: #697586; border-bottom: 1px solid #202939; padding: 0 0 8px; }
  .inv td { border-bottom: 1px solid #E5E5E5; padding: 12px 0; vertical-align: top; }
  .inv th.right, .inv td.right { padding-left: 16px; }
  .inv .num { width: 26px; color: #697586; }
  .group-row td { padding: 18px 0 6px; border-bottom: 0; font-size: 11.5px; font-weight: 600; color: #697586; }
  .bottom { display: flex; justify-content: space-between; align-items: flex-start; gap: 32px; margin-top: 24px; }
  .stamp-area { padding-top: 6px; min-width: 0; }
  .stamp { display: inline-block; padding: 4px 14px; border: 2px solid currentColor; border-radius: 6px; font-size: 15px; font-weight: 800; letter-spacing: 3px; transform: rotate(-6deg); opacity: 0.85; }
  .stamp.paid { color: #38C792; }
  .stamp.due { color: #d64545; }
  .pay-lines { margin-top: 14px; font-size: 12px; color: #697586; line-height: 1.7; }
  .sums { width: min(100%, 300px); flex-shrink: 0; }
  .sums div { display: flex; justify-content: space-between; gap: 16px; padding: 5px 0; }
  .sums .total { margin-top: 6px; padding-top: 10px; border-top: 1px solid #202939; font-size: 16px; font-weight: 700; }
  .sums .balance { margin-top: 4px; padding: 10px 0 0; border-top: 1px solid #E5E5E5; font-weight: 700; }
  .inv-foot { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; margin-top: 64px; }
  .thanks { font-weight: 600; }
  .fine { max-width: 340px; margin-top: 4px; font-size: 11px; color: #697586; }
  .signature { display: flex; flex-direction: column; align-items: flex-end; flex-shrink: 0; }
  .powered { font-size: 11px; color: #697586; }
  .full-logo { margin-top: 6px; }
  .full-logo svg { display: block; width: 140px; height: 28px; }
  .sign-rule { width: 190px; margin-top: 8px; border-top: 1px solid #202939; }
  .sign-caption { margin-top: 4px; font-size: 10.5px; color: #697586; }
`;
