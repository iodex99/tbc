// Statutory calendar (from the firm profile deck). Indicative dates for regular filers under current law.
// cat: it = income tax, tds = TDS/TCS, gst = GST, roc = MCA/ROC, pay = payroll, oth = other
export const categories = [
  { id: 'it', label: 'Income tax' },
  { id: 'tds', label: 'TDS / TCS' },
  { id: 'gst', label: 'GST' },
  { id: 'roc', label: 'MCA / ROC' },
  { id: 'pay', label: 'Payroll' },
  { id: 'oth', label: 'Other' }
];

export const monthly = [
  { day: 7, label: 'TDS / TCS deposit', cat: 'tds', note: 'Tax deducted or collected in the previous month.' },
  { day: 11, label: 'GSTR-1', cat: 'gst', note: 'Statement of outward supplies for monthly filers.' },
  { day: 15, label: 'PF & ESI', cat: 'pay', note: 'Provident fund and ESI contributions for the previous month.' },
  { day: 20, label: 'GSTR-3B', cat: 'gst', note: 'Summary return and tax payment for monthly filers.' }
];

// month: 1 = January ... 12 = December. Listed in financial-year order (April to March).
export const months = [
  { month: 4, name: 'April', short: 'APR', items: [
    { day: 30, label: 'TDS deposit for March', cat: 'tds' },
    { day: 30, label: 'MSME-1 (Oct–Mar)', cat: 'roc' }
  ] },
  { month: 5, name: 'May', short: 'MAY', items: [
    { day: 30, label: 'LLP annual return (Form 11)', cat: 'roc' },
    { day: 31, label: 'Q4 TDS returns', cat: 'tds' }
  ] },
  { month: 6, name: 'June', short: 'JUN', items: [
    { day: 15, label: 'Advance tax — 15%', cat: 'it' },
    { day: 30, label: 'DPT-3 (company deposits)', cat: 'roc' }
  ] },
  { month: 7, name: 'July', short: 'JUL', items: [
    { day: 31, label: 'ITR — no business income', cat: 'it' },
    { day: 31, label: 'Q1 TDS returns', cat: 'tds' }
  ] },
  { month: 8, name: 'August', short: 'AUG', items: [
    { day: 31, label: 'ITR — non-audit business & professionals', cat: 'it', isNew: 'New from 2026' }
  ] },
  { month: 9, name: 'September', short: 'SEP', items: [
    { day: 15, label: 'Advance tax — 45%', cat: 'it' },
    { day: 30, label: 'Tax-audit report', cat: 'it' },
    { day: 30, label: 'AGM (companies)', cat: 'roc' }
  ] },
  { month: 10, name: 'October', short: 'OCT', items: [
    { day: 30, label: 'LLP Form 8 · AOC-4*', cat: 'roc' },
    { day: 31, label: 'ITR — audit cases', cat: 'it' },
    { day: 31, label: 'Q2 TDS returns', cat: 'tds' },
    { day: 31, label: 'MSME-1 (Apr–Sep)', cat: 'roc' }
  ] },
  { month: 11, name: 'November', short: 'NOV', items: [
    { day: 29, label: 'MGT-7 annual return*', cat: 'roc' },
    { day: 30, label: 'ITR — transfer-pricing cases', cat: 'it' }
  ] },
  { month: 12, name: 'December', short: 'DEC', items: [
    { day: 15, label: 'Advance tax — 75%', cat: 'it' },
    { day: 31, label: 'GSTR-9 / 9C annual return', cat: 'gst' },
    { day: 31, label: 'Belated ITR', cat: 'it' }
  ] },
  { month: 1, name: 'January', short: 'JAN', items: [
    { day: 31, label: 'Q3 TDS returns', cat: 'tds' }
  ] },
  { month: 2, name: 'February', short: 'FEB', items: [
    { day: 1, label: 'Union Budget — review the changes', cat: 'oth' }
  ] },
  { month: 3, name: 'March', short: 'MAR', items: [
    { day: 15, label: 'Advance tax — 100%', cat: 'it' },
    { day: 31, label: 'Revised ITR · year-end planning', cat: 'it' }
  ] }
];

export const footnote = 'Indicative due dates for regular filers under current law; dates can be extended by notification (for FY 2025-26 the CBDT moved the tax-audit report to 21 Oct 2026 and audit-case ITRs to 21 Nov 2026). *AGM-linked, assuming an AGM on 30 September.';
