// Firm-level content drawn from the firm profile deck (reference/).

export const vision = 'To be the chartered accountants our clients turn to first, for every number that matters and every decision built on it.';
export const mission = 'To deliver audit, tax and advisory work with technical rigour, partner-level attention and on-time compliance, so that our clients stay compliant, informed and ready to grow.';
export const groundedIn = 'Grounded in the profession’s first principles: integrity, objectivity, professional competence, confidentiality and professional behaviour.';

export const pillars = [
  { icon: 'audit', label: 'Partner-led' },
  { icon: 'scale', label: 'ICAI-governed' },
  { icon: 'cloud', label: 'Digital-first' }
];

export const principles = [
  { num: '01', icon: 'scale', title: 'Integrity', text: 'The right answer over the convenient one, in every opinion we sign.' },
  { num: '02', icon: 'eye', title: 'Independence', text: 'Our conclusions follow the evidence, never the relationship.' },
  { num: '03', icon: 'lock', title: 'Confidentiality', text: 'Your information stays protected, by professional duty and by design.' },
  { num: '04', icon: 'book', title: 'Excellence', text: 'Technical depth, continuous learning and a second review on every file.' },
  { num: '05', icon: 'clock', title: 'Timeliness', text: 'Statutory deadlines are fixed. We plan backwards from every due date.' },
  { num: '06', icon: 'chat', title: 'Client care', text: 'Plain-language advice and relationships that last for years.' }
];

export const motto = {
  devanagari: 'य एष सुप्तेषु जागर्ति',
  transliteration: 'ya esha supteshu jagarti',
  translation: 'One who stays awake while others sleep.',
  note: 'The motto of the Institute of Chartered Accountants of India, drawn from the Katha Upanishad. For us it describes the work itself: staying alert to every deadline, amendment and risk, so that our clients don’t have to.'
};

export const timeline = [
  { date: '22 Sep 2025', iso: '2025-09-22', title: 'GST 2.0', text: 'Rates rationalised to two main slabs, 5% and 18%, with 40% for select goods.', post: 'gst-2-0-rate-changes-what-to-recheck' },
  { date: '21 Nov 2025', iso: '2025-11-21', title: 'Labour Codes', text: 'Four codes in force: wages, social security, industrial relations and OSH.', post: 'labour-codes-payroll-wage-structure' },
  { date: 'Nov 2025', iso: '2025-11', title: 'DPDP Rules', text: 'Data-protection rules notified, starting an 18-month runway to full compliance.', post: 'dpdp-act-readiness-finance-hr' },
  { date: '1 Apr 2026', iso: '2026-04-01', title: 'Income-tax Act, 2025', text: 'Replaces the 1961 Act: 536 sections instead of 819; “tax year” replaces PY/AY.', post: 'income-tax-act-2025-what-changes' },
  { date: '31 Aug 2026', iso: '2026-08-31', title: 'New ITR due date', text: 'Non-audit business and professional returns (ITR-3/4) now due 31 August.', post: 'itr-due-dates-31-august-deadline' },
  { date: '13 May 2027', iso: '2027-05-13', title: 'DPDP in full force', text: 'All obligations and penalties under the Data Protection Act apply.', post: 'dpdp-act-readiness-finance-hr', upcoming: true }
];
export const timelineMeaning = 'Re-mapped tax sections, restructured salary components, new data-handling duties and a new filing calendar. We track each change and turn it into a dated action list for your business.';

export const stats = [
  { label: 'ITR filings', value: 7.8, decimals: 1, prefix: '', suffix: '+', unit: 'crore income-tax returns filed for AY 2026-27', source: 'Income Tax Dept, as of 31 Aug 2026' },
  { label: 'GST taxpayers', value: 1.67, decimals: 2, prefix: '', suffix: '', unit: 'crore active GST taxpayers', source: 'GSTN, as of 30 June 2026' },
  { label: 'GST payments', value: 23.3, decimals: 1, prefix: '₹', suffix: '', unit: 'lakh crore in GST payments recorded', source: 'GSTN, FY 2025-26' },
  { label: 'E-way bills', value: 155, decimals: 0, prefix: '', suffix: '+', unit: 'crore e-way bills generated', source: 'GSTN, FY 2025-26' }
];
export const statsWhy = 'Returns, GST filings, e-invoices and e-way bills flow into connected government systems. Mismatches are flagged automatically, and notices follow.';
export const statsPunch = 'Reconciled books are the first line of defence.';

export const clientGroups = [
  {
    slug: 'start-ups-founders', num: '01', icon: 'zap', title: 'Start-ups & founders',
    lede: 'From the choice of entity to the first institutional round, with books an investor can rely on.',
    points: ['Entity choice and incorporation', 'Start-up India recognition and tax-benefit eligibility', 'Cap tables, ESOPs and fund-raising compliance', 'Investor-ready books, MIS and due-diligence prep'],
    detail: 'Founders are asked for the same things at every stage: a clean cap table, filings that are up to date, and numbers that reconcile. We set those up early, so that a term sheet is followed by a short diligence and not a long clean-up.',
    services: ['corporate-roc-compliance', 'accounting-mis-virtual-cfo', 'advisory-transactions'],
    post: 'start-up-compliance-checklist-incorporation-to-funding'
  },
  {
    slug: 'nris-global-indians', num: '02', icon: 'plane', title: 'NRIs & global Indians',
    lede: 'Indian tax and FEMA obligations handled remotely, wherever you live.',
    points: ['Residential status and treaty relief', 'Property sales, capital gains and lower-TDS certificates', 'Repatriation and NRE / NRO compliance', 'Returns, refunds and notices, handled remotely'],
    detail: 'An NRI’s obligations in India depend on a day-count, a treaty and the kind of account the money sits in. We work out the position before a sale or remittance, obtain the certificates that reduce withholding, and see refunds through to credit.',
    services: ['fema-international-nri', 'direct-taxation'],
    post: 'nri-selling-property-in-india-tds-capital-gains-repatriation'
  },
  {
    slug: 'ngos-trusts-section-8', num: '03', icon: 'heart', title: 'NGOs, trusts & Section 8',
    lede: 'Registrations, audits and donor reporting for organisations that answer to the public.',
    points: ['Tax-exemption registrations and renewals', 'CSR-1 registration and CSR reporting', 'FCRA registration and annual returns', 'Trust audits, utilisation and donor reporting'],
    detail: 'Non-profits carry more reporting than most businesses of their size: exemption conditions, application-of-income rules, CSR and FCRA returns and donor-specific utilisation statements. We keep the registrations alive and the reporting consistent across all of them.',
    services: ['audit-assurance', 'direct-taxation', 'corporate-roc-compliance'],
    post: null
  },
  {
    slug: 'families-hnis', num: '04', icon: 'home', title: 'Families & HNIs',
    lede: 'One view of the household’s income, taxes and succession.',
    points: ['Household tax planning across all income', 'Capital-gains and investment-income reporting', 'Succession, HUF and family-holding structures', 'Advance-tax tracking and notice management'],
    detail: 'Family finances span salaries, businesses, property, listed and unlisted investments and, often, more than one country. We plan across the household rather than return by return, track advance tax through the year and keep succession documents in step with the assets.',
    services: ['direct-taxation', 'advisory-transactions', 'fema-international-nri'],
    post: 'advance-tax-instalments-15-45-75-100'
  }
];

export const industries = [
  { title: 'Manufacturing & exports', photo: 'ind-manufacturing', text: 'Inventory, costing, export refunds', more: 'Stock records and costing that support both the audit and the GST refund claim, with export documentation reconciled to shipping bills.' },
  { title: 'Real estate & construction', photo: 'ind-realestate', text: 'Project accounting, GST on works contracts', more: 'Project-wise revenue recognition, GST on works contracts and joint developments, and RERA-linked account certifications.' },
  { title: 'Start-ups & technology', photo: 'ind-tech', text: 'Funding compliance, ESOPs, SaaS revenue', more: 'Subscription revenue and deferred income, ESOP accounting and perquisite tax, and FEMA reporting for foreign investors.' },
  { title: 'Healthcare & pharma', photo: 'ind-health', text: 'Clinic and hospital accounts, GST exemptions', more: 'Separating exempt healthcare services from taxable supplies, pharmacy stock controls and doctor-payout TDS.' },
  { title: 'Retail & D2C brands', photo: 'ind-retail', text: 'Marketplace reconciliations, TCS credits', more: 'Matching marketplace settlement reports to sales, commission and returns, and claiming TCS and TDS credits withheld by operators.' },
  { title: 'Hospitality & food', photo: 'ind-hospitality', text: 'Outlet-level MIS, GST rate mapping', more: 'Outlet-wise profitability, food-cost tracking and correct GST rates across dine-in, delivery and accommodation.' },
  { title: 'Education & coaching', photo: 'ind-education', text: 'Fee accounting, multi-branch MIS', more: 'Fee receivables and advance fees by batch, branch-wise MIS and the line between exempt education and taxable coaching.' },
  { title: 'Logistics & trading', photo: 'ind-logistics', text: 'E-way bills, working capital, credit control', more: 'E-way bill and e-invoice discipline, debtor ageing and credit limits, and working-capital data for bankers.' },
  { title: 'Media & creative', photo: 'ind-media', text: 'Royalties, withholding tax, cross-border fees', more: 'Royalty and licence income, withholding tax on payments to artists and non-residents, and Form 15CA/15CB for foreign fees.' },
  { title: 'Banks, NBFCs & co-operatives', photo: 'ind-banking', text: 'Statutory, concurrent and branch audits', more: 'Branch and concurrent audits, income recognition and asset classification checks, and regulatory returns.' },
  { title: 'Professionals & consultants', photo: 'ind-professionals', text: 'Presumptive tax, advance tax, books', more: 'Choosing between presumptive and regular taxation, advance-tax instalments, GST on professional fees and simple, usable books.' },
  { title: 'Non-profits & institutions', photo: 'ngos-trusts-section-8', text: 'Exemptions, CSR and FCRA', more: 'Exemption registrations, application-of-income tracking, CSR utilisation certificates and FCRA returns.' }
];

export const processSteps = [
  { num: 1, title: 'Understand', text: 'A discovery meeting on your business, entities, people and current filings.' },
  { num: 2, title: 'Diagnose', text: 'A compliance health-check: gaps, exposures and quick wins, in writing.' },
  { num: 3, title: 'Plan', text: 'An engagement letter with scope, timelines, owners and a dated calendar.' },
  { num: 4, title: 'Execute', text: 'Work done by a dedicated team, reviewed and signed off by a partner.' },
  { num: 5, title: 'Report', text: 'Clear reporting: what was filed, what it means and what comes next.' },
  { num: 6, title: 'Stay ahead', text: 'Reminders, law-change alerts and an annual review of your structure.' }
];
export const processPromises = ['One point of contact', 'One shared calendar', 'One partner accountable'];

export const engagementModels = [
  { num: '01', title: 'Compliance retainer', bestFor: 'Businesses that want every filing handled, all year.', includes: ['Accounting and GST', 'TDS and payroll', 'Audit, ITR and ROC'] },
  { num: '02', title: 'Project assignments', bestFor: 'Defined pieces of work with a clear end-point.', includes: ['Audits, certifications', 'Valuation, due diligence', 'Entity restructuring'] },
  { num: '03', title: 'Virtual CFO', bestFor: 'Growing companies without a full-time finance head.', includes: ['Monthly MIS, board packs', 'Budgets and forecasts', 'Lender, investor reports'] },
  { num: '04', title: 'Advisory on call', bestFor: 'Owners who want advice before they decide.', includes: ['Tax-impact opinions', 'Deal structuring', 'Dispute strategy'] }
];

export const digitalIntro = 'Tax administration is now data-driven. AIS cross-checks reported income, GSTR-2B drives input-tax credit, e-invoices reach the GST network in real time and assessments are conducted faceless. Our working model is built for that system.';
export const digitalPractices = [
  { icon: 'folder', title: 'Secure document exchange', text: 'Access-controlled cloud folders instead of loose email attachments.' },
  { icon: 'refresh', title: 'Reconcile before we file', text: 'AIS, Form 26AS, GSTR-2B and your books matched before anything is submitted.' },
  { icon: 'chart', title: 'See your numbers monthly', text: 'MIS and dashboards so decisions are made on current data, not last year’s.' }
];
export const platforms = ['Income-tax e-filing & AIS', 'GST portal & e-invoice IRP', 'MCA V3', 'TRACES', 'EPFO & ESIC', 'RBI FIRMS (FEMA)', 'Tally Prime', 'Zoho Books', 'QuickBooks', 'Excel & Power BI', 'Google Workspace', 'Microsoft 365'];
export const platformsNote = 'Product names are trademarks of their respective owners.';

export const commitments = [
  { num: '01', icon: 'audit', title: 'Partner review', text: 'Every deliverable is reviewed by a partner before it leaves the firm.' },
  { num: '02', icon: 'clock', title: 'One working day', text: 'Every query acknowledged within one working day.' },
  { num: '03', icon: 'calendar', title: 'A shared calendar', text: 'A dated compliance calendar for your entities, with advance reminders.' },
  { num: '04', icon: 'pen', title: 'Written scope', text: 'An engagement letter that fixes scope, timelines and responsibilities.' },
  { num: '05', icon: 'lock', title: 'Data protection', text: 'Access-controlled document handling, aligned with the DPDP Act.' },
  { num: '06', icon: 'chat', title: 'Plain language', text: 'Reports that say what was done, what it means and what comes next.' }
];

export const associateNetwork = 'Company Secretaries, advocates and registered valuers we work alongside when an engagement needs them.';

export const whoWeWorkWith = ['Owner-managed businesses', 'Start-ups', 'Professionals', 'NRIs', 'Trusts', 'Growing companies'];

export const sources = [
  { topic: 'ITR filings, AY 2026-27', text: 'Income Tax Department via Telangana Today, 1 Sep 2026' },
  { topic: 'GST taxpayers, payments, e-way bills', text: 'GSTN “Nine Years of GST” report, summarised by A2Z Taxcorp, 20 Aug 2026' },
  { topic: 'Income-tax Act, 2025', text: 'Outlook Money, “Centre notifies Income Tax Act 2025: key takeaways”' },
  { topic: 'ITR due dates, AY 2026-27', text: 'India Policy Hub, 4 Jun 2026' },
  { topic: 'CBDT extension, FY 2025-26', text: 'CBDT press release via StaffNews, Sep 2026' },
  { topic: 'Labour Codes', text: 'King Stubb & Kasiva, “All four labour codes enforced from 21 November 2025”' },
  { topic: 'DPDP timelines', text: 'Uniqus, “Digital Personal Data Protection Act timelines”, 21 Nov 2025' },
  { topic: 'GST 2.0 rates', text: 'Taxaj, “GST 2.0 new slabs (5%, 18% & 40%) effective 22 September 2025”' },
  { topic: 'ICAI motto', text: 'ICAI; CAclubindia expert answers' }
];
export const sourcesNote = 'Regulatory dates and figures are as published at the time of writing (October 2026). Verify against the latest notifications before relying on them.';
