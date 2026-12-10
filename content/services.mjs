// The eight practice areas. `scope` lists come straight from the firm profile deck;
// everything else is supporting explanation. Keep claims factual (ICAI Code of Ethics).
export const services = [
  {
    slug: 'audit-assurance',
    num: '01',
    icon: 'audit',
    title: 'Audit & Assurance',
    short: 'Statutory, tax, internal and specialised audits.',
    forWhom: 'For companies, LLPs, firms, co-operatives, banks and trusts',
    metaDescription: 'Statutory audits with CARO reporting, tax audits, internal and concurrent audits, bank branch audits, IFC testing and Ind AS advice from The Bassein Consultancy.',
    lede: 'An audit opinion is only as good as the evidence behind it. Ours are planned around risk, tested against source documents and signed by a partner who has read the file.',
    intro: [
      'Audit is where the firm’s first principles are most visible: independence in judgement, professional scepticism and conclusions that follow the evidence. We audit companies, LLPs, partnership firms, co-operative societies, bank branches and trusts, and we report in the form each statute requires.',
      'Every audit starts with an understanding of how your business earns, spends and records. From that we build a risk-based plan, agree a document list and timetable, and keep one point of contact through fieldwork, review and sign-off.'
    ],
    scope: [
      'Statutory audits under the Companies Act, 2013, with CARO reporting',
      'Tax audits and audit-report filing',
      'Internal, concurrent and management audits',
      'Bank branch, stock and receivables audits',
      'Limited reviews and certifications for lenders and regulators',
      'Internal financial controls (IFC) testing',
      'Ind AS / AS implementation and accounting-policy advice'
    ],
    approach: [
      { title: 'Plan around risk', text: 'We map revenue streams, related parties, estimates and system controls first, then decide where testing needs to go deep and where analytical review is enough.' },
      { title: 'Ask once', text: 'A single, dated requirements list is shared before fieldwork. Documents come through access-controlled folders, so nothing is requested twice or lost in email.' },
      { title: 'Second review on every file', text: 'Working papers are reviewed by a senior before they reach the partner. Open points are tracked in one list until each is closed or reported.' },
      { title: 'Report in plain language', text: 'Alongside the statutory report you receive a management letter: what we found, why it matters and what we suggest, ranked by priority.' }
    ],
    deliverables: [
      'Audit report in the statutory format, with CARO annexure where applicable',
      'Tax-audit report uploaded within the due date',
      'Management letter with control observations and recommendations',
      'Certificates for lenders, regulators and tenders, issued with UDIN',
      'A closing meeting with the people charged with governance'
    ],
    triggers: [
      'You have incorporated a company and need to appoint a first auditor',
      'Your turnover is approaching the tax-audit threshold',
      'A lender has asked for a stock audit, limited review or certificate',
      'The board wants an independent look at controls before a funding round',
      'You are moving to Ind AS or changing a significant accounting policy'
    ],
    faqs: [
      { q: 'Which entities need a statutory audit?', a: 'Every company registered under the Companies Act, 2013 must have its financial statements audited each year, whatever its turnover. An LLP needs an audit once its turnover exceeds ₹40 lakh or its contribution exceeds ₹25 lakh. Trusts, societies and co-operatives are audited under the laws that govern them.' },
      { q: 'How is a tax audit different from a statutory audit?', a: 'A statutory audit gives shareholders an opinion on whether the financial statements show a true and fair view. A tax audit is required by income-tax law once turnover or receipts cross the prescribed limits, and it reports tax-relevant particulars in a prescribed form. Many businesses need both, and the two are planned together.' },
      { q: 'What is CARO?', a: 'The Companies (Auditor’s Report) Order, 2020 requires the auditor of specified companies to report on additional matters such as property records, inventory, loans, statutory dues, defaults and fraud. It is issued as an annexure to the main audit report.' },
      { q: 'Can our auditor also keep our books?', a: 'No. The Companies Act restricts a statutory auditor from providing accounting and book-keeping services to the company it audits. Where we act as statutory auditors, the books are kept by the client or by another firm; where we keep the books, the audit is done by someone else.' }
    ],
    related: ['direct-taxation', 'risk-forensic-governance', 'accounting-mis-virtual-cfo'],
    tags: ['audit', 'compliance']
  },
  {
    slug: 'direct-taxation',
    num: '02',
    icon: 'tax',
    title: 'Direct Taxation',
    short: 'Returns, planning, TDS, assessments and appeals.',
    forWhom: 'For individuals, HUFs, firms, LLPs, companies and trusts',
    metaDescription: 'Income-tax returns, year-round tax planning, advance tax, TDS/TCS compliance, faceless assessments, appeals and transition to the Income-tax Act, 2025.',
    lede: 'Income-tax work now runs on a new statute, a new filing calendar and a data-matched, faceless system. We handle the return, the plan behind it and the notice that may follow.',
    intro: [
      'From 1 April 2026 the Income-tax Act, 2025 replaces the 1961 Act: 536 sections instead of 819, and a single “tax year” in place of the previous year and assessment year. Rates did not need a new law, but every section reference, form and internal checklist has to be re-mapped.',
      'We prepare returns for individuals, HUFs, firms, LLPs, companies and trusts, plan advance tax through the year, run TDS and TCS compliance, and represent clients in faceless assessments and appeals. Before anything is filed, AIS, Form 26AS and the books are reconciled.'
    ],
    scope: [
      'Income-tax returns and year-round tax planning',
      'Advance-tax computation and payment schedules',
      'TDS / TCS compliance, returns and certificates',
      'Faceless assessments, scrutiny and notice responses',
      'Appeals before CIT(A) and representation at the ITAT',
      'Transition mapping to the Income-tax Act, 2025',
      'Capital-gains planning and treaty (DTAA) relief'
    ],
    approach: [
      { title: 'Plan before the year ends', text: 'Tax positions are reviewed before 31 March, while choices on investments, capital gains, remuneration and regime are still open.' },
      { title: 'Reconcile before we file', text: 'The Annual Information Statement, Form 26AS and TDS certificates are matched to your books and bank statements. Differences are resolved or explained in the working file before the return goes in.' },
      { title: 'Instalments on the calendar', text: 'Advance tax is computed ahead of 15 June, 15 September, 15 December and 15 March, with a short note on the assumptions used.' },
      { title: 'Reply on record, on time', text: 'Notices are logged with their due dates the day they arrive. Replies are drafted with supporting evidence and filed through the e-proceedings portal.' }
    ],
    deliverables: [
      'Filed return with computation, reconciliation and acknowledgement',
      'Advance-tax working for each instalment',
      'Quarterly TDS / TCS returns and certificates',
      'Written replies to notices, with a tracker of open proceedings',
      'A section-mapping note from the 1961 Act to the 2025 Act for your recurring transactions'
    ],
    triggers: [
      'You have income from more than one source, or from more than one country',
      'You sold property, shares or a business interest this year',
      'A notice, intimation or mismatch has appeared on the e-filing portal',
      'Your TDS returns show defaults or short deductions on TRACES',
      'Your finance team needs its checklists re-mapped to the new Act'
    ],
    faqs: [
      { q: 'What changes with the Income-tax Act, 2025?', a: 'The Act applies from 1 April 2026 and replaces the Income-tax Act, 1961. It has 536 sections instead of 819 and uses one “tax year” instead of the previous year and assessment year. The law was restructured and simplified rather than rewritten in substance, so the main practical task is re-mapping section numbers, forms and processes. Proceedings for earlier years continue under the 1961 Act.' },
      { q: 'When are income-tax returns due?', a: 'Under current law the indicative dates are 31 July for taxpayers without business income, 31 August for non-audit business and professional returns (new from 2026), 31 October for audit cases and 30 November for transfer-pricing cases. Dates can be extended by notification, so check the current year’s position.' },
      { q: 'What is a faceless assessment?', a: 'An assessment conducted entirely online, without the taxpayer meeting the assessing officer. Notices are issued and replies are filed through the e-proceedings section of the income-tax portal, and cases are allocated to assessment units electronically.' },
      { q: 'We have received a notice. What should we do first?', a: 'Note the section it is issued under and the due date, download the full notice from the portal, and do not reply in a hurry. Most notices arise from a mismatch between the return and third-party data, so the first step is a reconciliation. A reasoned reply with evidence, filed on time, resolves a large share of them.' }
    ],
    related: ['gst-indirect-taxes', 'fema-international-nri', 'audit-assurance'],
    tags: ['income-tax', 'tds']
  },
  {
    slug: 'gst-indirect-taxes',
    num: '03',
    icon: 'gst',
    title: 'GST & Indirect Taxes',
    short: 'Returns, reconciliations, refunds and disputes.',
    forWhom: 'For manufacturers, traders, service providers and exporters',
    metaDescription: 'GST registration, GSTR-1 and GSTR-3B returns, GSTR-9/9C, ITC reconciliation with GSTR-2B, e-invoicing, refunds, notices and appeals after GST 2.0.',
    lede: 'GST is a monthly discipline. Returns, input-tax credit and e-invoices have to agree with each other and with your books, every period.',
    intro: [
      'GST 2.0 took effect on 22 September 2025 and rationalised rates to two main slabs, 5% and 18%, with 40% for select goods. Rate masters, price lists and contracts written before that date need a second look.',
      'We register businesses, file monthly and quarterly returns, reconcile input-tax credit with GSTR-2B, set up e-invoicing and e-way bills, pursue refunds and reply to notices. The aim is simple: what you file should match what your suppliers and customers file.'
    ],
    scope: [
      'GST registration, amendments and cancellation',
      'Monthly and quarterly returns: GSTR-1, IFF and GSTR-3B',
      'Annual return and reconciliation: GSTR-9 and 9C',
      'Input-tax-credit reconciliation with GSTR-2B',
      'E-invoicing and e-way bill set-up and reviews',
      'Refunds for exports, inverted duty and excess cash',
      'Notices, show-cause replies, appeals and GST audits'
    ],
    approach: [
      { title: 'A fixed monthly rhythm', text: 'Sales data is closed for GSTR-1 by the 11th and tax is settled in GSTR-3B by the 20th. Cut-off dates for your team are set a few days ahead of each.' },
      { title: 'Credit matched to GSTR-2B', text: 'Purchase registers are matched invoice by invoice with GSTR-2B. Missing invoices are followed up with suppliers before credit is claimed, not after a notice.' },
      { title: 'Rates checked at source', text: 'HSN and SAC codes, rate masters and exemption entries are reviewed against current notifications, with the GST 2.0 changes mapped for each product line.' },
      { title: 'Refunds with a clean trail', text: 'Refund applications are filed with reconciled statements and shipping or export documents in order, so deficiency memos are less likely.' }
    ],
    deliverables: [
      'Filed GSTR-1 / IFF and GSTR-3B with working papers',
      'Monthly ITC reconciliation with a supplier follow-up list',
      'GSTR-9 and GSTR-9C with a books-to-returns reconciliation',
      'Refund applications and replies to deficiency memos',
      'Drafted replies to notices and show-cause notices, and appeal papers'
    ],
    triggers: [
      'Your turnover is crossing the registration or e-invoicing threshold',
      'Input-tax credit in your books does not match GSTR-2B',
      'Refunds are stuck or have been rejected',
      'You have received a notice, DRC-01 or audit intimation',
      'Your products or services were affected by the GST 2.0 rate changes'
    ],
    faqs: [
      { q: 'What did GST 2.0 change?', a: 'From 22 September 2025 GST rates were rationalised to two main slabs, 5% and 18%, with a 40% rate for select goods. Businesses needed to update rate masters, price lists, invoices and contracts, and to review credit on stock held on the changeover date.' },
      { q: 'Why does GSTR-2B matter so much?', a: 'GSTR-2B is the auto-generated statement of input-tax credit based on what your suppliers have reported. Credit is available only for invoices that appear in it, so a monthly match between your purchase register and GSTR-2B is the main control over ITC.' },
      { q: 'Who has to file GSTR-9 and GSTR-9C?', a: 'GSTR-9 is the annual return for regular taxpayers and is due by 31 December after the financial year. Under notifications issued for recent years it has been optional up to ₹2 crore of aggregate turnover. GSTR-9C, a self-certified reconciliation statement, applies above ₹5 crore.' },
      { q: 'When does e-invoicing apply?', a: 'E-invoicing applies to registered persons whose aggregate turnover has exceeded ₹5 crore in any financial year from 2017-18 onwards, for business-to-business supplies and exports. Invoices are reported to an Invoice Registration Portal, which returns an IRN and a signed QR code.' }
    ],
    related: ['direct-taxation', 'accounting-mis-virtual-cfo', 'corporate-roc-compliance'],
    tags: ['gst']
  },
  {
    slug: 'corporate-roc-compliance',
    num: '04',
    icon: 'corporate',
    title: 'Corporate & ROC Compliance',
    short: 'Incorporation, MCA filings and statutory records.',
    forWhom: 'For companies, LLPs, Section 8 entities and start-ups',
    metaDescription: 'Company and LLP incorporation, annual MCA filings (AOC-4, MGT-7, LLP Forms 8 and 11), board records, share capital changes, Start-up India and Udyam registration.',
    lede: 'A company is a legal person with a filing calendar of its own. We set entities up correctly and keep their records, registers and MCA filings current.',
    intro: [
      'Corporate compliance rarely fails on a difficult question. It fails on a missed date: an annual return filed late, a resolution that was never recorded, an allotment reported after the window closed. Late fees under the Companies Act accrue daily and are not capped for most forms.',
      'We incorporate companies, LLPs and partnership firms, maintain statutory registers and minutes, and file annual and event-based forms on MCA V3. Where an engagement needs a Company Secretary, advocate or registered valuer, we work alongside our associate network.'
    ],
    scope: [
      'Company, LLP and partnership-firm incorporation',
      'Annual MCA filings: AOC-4, MGT-7, LLP Forms 8 and 11',
      'Board and general-meeting documentation and registers',
      'Changes in capital, directors, objects and registered office',
      'Share allotments, transfers and capital restructuring',
      'Conversions, strike-off and closure',
      'Start-up India (DPIIT) and MSME (Udyam) registrations'
    ],
    approach: [
      { title: 'Choose the entity deliberately', text: 'Private company, LLP, partnership or one-person company: we compare tax, compliance cost, funding plans and exit options before anything is filed.' },
      { title: 'One calendar per entity', text: 'Each entity gets a dated list of annual and half-yearly filings, with AGM-linked dates recomputed if the meeting date moves.' },
      { title: 'Records kept as you go', text: 'Minutes, registers and resolutions are prepared when the event happens, so that a due diligence or a bank request does not turn into a reconstruction exercise.' },
      { title: 'Events reported inside the window', text: 'Allotments, director changes, charges and office shifts each have their own form and deadline. We track them from the board decision to the MCA acknowledgement.' }
    ],
    deliverables: [
      'Certificate of incorporation, PAN, TAN and first-compliance pack',
      'Filed AOC-4, MGT-7 / MGT-7A, DPT-3 and MSME-1 with challans',
      'LLP Form 11 and Form 8',
      'Minutes, notices, resolutions and updated statutory registers',
      'DPIIT recognition and Udyam registration certificates'
    ],
    triggers: [
      'You are starting a business and choosing between a company and an LLP',
      'A funding round, share transfer or ESOP grant is planned',
      'Annual filings are overdue or a director’s DIN has been flagged',
      'You want to convert, merge, or close an entity',
      'An investor or lender has asked for your statutory records'
    ],
    faqs: [
      { q: 'What does a company have to file every year?', a: 'At a minimum: financial statements in AOC-4 within 30 days of the AGM, the annual return in MGT-7 or MGT-7A within 60 days of the AGM, DPT-3 for deposits and exempted loans by 30 June, and MSME-1 half-yearly where payments to micro and small enterprises are outstanding beyond 45 days. Directors also complete an annual KYC.' },
      { q: 'What does an LLP have to file every year?', a: 'The annual return in Form 11 by 30 May and the Statement of Account and Solvency in Form 8 by 30 October, along with its income-tax return. An audit is needed once turnover exceeds ₹40 lakh or contribution exceeds ₹25 lakh.' },
      { q: 'Company or LLP: which is better?', a: 'It depends on the plan. A private limited company suits businesses that expect to raise equity or issue ESOPs. An LLP has lighter compliance and no dividend layer, and often suits professional and family-run businesses. We compare both against your funding, tax and succession plans before recommending one.' },
      { q: 'What is DPIIT recognition?', a: 'Recognition as a start-up by the Department for Promotion of Industry and Internal Trade under the Start-up India scheme. It is the gateway to benefits such as eligibility to apply for the start-up tax holiday and simpler compliance in certain areas. Eligibility depends on the age, turnover and nature of the entity.' }
    ],
    related: ['advisory-transactions', 'accounting-mis-virtual-cfo', 'fema-international-nri'],
    tags: ['corporate', 'start-ups']
  },
  {
    slug: 'accounting-mis-virtual-cfo',
    num: '05',
    icon: 'chart',
    title: 'Accounting, MIS & Virtual CFO',
    short: 'Books, payroll, dashboards and CFO support.',
    forWhom: 'For growing businesses without a full in-house finance team',
    metaDescription: 'Bookkeeping on Tally Prime, Zoho Books and QuickBooks, monthly closing, MIS dashboards, payroll with PF and ESI, budgets, cash-flow forecasts and Virtual CFO.',
    lede: 'Clean books are the first line of defence in a data-matched tax system, and the starting point for every decision that follows.',
    intro: [
      'Returns, GST filings, e-invoices and e-way bills now flow into connected government systems, and mismatches are flagged automatically. Books that are closed and reconciled every month are no longer a refinement. They are how notices are avoided.',
      'We keep books on Tally Prime, Zoho Books and QuickBooks, run payroll with PF, ESI and professional-tax compliance, and turn the numbers into a monthly MIS pack. For companies that need finance leadership without a full-time hire, we work as a Virtual CFO.'
    ],
    scope: [
      'Bookkeeping on Tally Prime, Zoho Books and QuickBooks',
      'Monthly closing, reconciliations and financial statements',
      'MIS packs and management dashboards',
      'Payroll with PF, ESI and professional-tax compliance',
      'Budgets, cash-flow forecasts and working-capital reviews',
      'Virtual CFO: board packs, lender and investor reporting',
      'Process and ERP set-up, with automation where it pays off'
    ],
    approach: [
      { title: 'Close every month', text: 'Bank, vendor, customer, GST and TDS ledgers are reconciled on a fixed closing calendar, so the year-end is a formality and not a rescue.' },
      { title: 'One page that gets read', text: 'The MIS pack leads with a one-page summary: revenue, margins, cash, receivables and the three things that changed. Detail sits behind it.' },
      { title: 'Cash before profit', text: 'A rolling cash-flow forecast shows tax, payroll and loan outflows against expected collections, weeks before they fall due.' },
      { title: 'Automate what repeats', text: 'Bank feeds, recurring invoices, approval workflows and payroll integrations are set up where the volume justifies them, and left alone where it does not.' }
    ],
    deliverables: [
      'Reconciled books and monthly financial statements',
      'MIS pack and dashboard on an agreed date each month',
      'Payroll register, payslips and PF / ESI / PT challans',
      'Annual budget and rolling cash-flow forecast',
      'Board, lender and investor reporting packs'
    ],
    triggers: [
      'Your books are updated only at year-end or only for GST',
      'You are making decisions on last year’s numbers',
      'A lender or investor wants monthly reporting',
      'Payroll structures need review after the Labour Codes',
      'The business has outgrown spreadsheets but not yet a finance head'
    ],
    faqs: [
      { q: 'What does a Virtual CFO do?', a: 'A Virtual CFO provides part-time finance leadership: monthly MIS and board packs, budgets and forecasts, working-capital and banking discussions, investor and lender reporting, and oversight of the accounting and compliance team. It suits growing companies that need the judgement of a finance head without a full-time appointment.' },
      { q: 'Which accounting software do you work on?', a: 'Tally Prime, Zoho Books and QuickBooks for books, with Excel and Power BI for analysis and dashboards. We generally work on the system you already use and recommend a change only when the current set-up is holding the business back.' },
      { q: 'When are PF and ESI contributions due?', a: 'Provident fund and ESI contributions for a month are due by the 15th of the following month. Late deposits attract interest and damages, and delayed employee contributions can also affect income-tax deductions.' },
      { q: 'How often will we see our numbers?', a: 'Monthly, on a date agreed in the engagement letter. The pack includes a profit and loss statement, balance sheet, cash position, receivables and payables ageing, and a statutory-compliance status.' }
    ],
    related: ['gst-indirect-taxes', 'advisory-transactions', 'risk-forensic-governance'],
    tags: ['accounting', 'virtual-cfo']
  },
  {
    slug: 'advisory-transactions',
    num: '06',
    icon: 'briefcase',
    title: 'Advisory & Transactions',
    short: 'Valuation, due diligence, funding and restructuring.',
    forWhom: 'For promoters, investors, lenders and family businesses',
    metaDescription: 'Business and share valuation, financial and tax due diligence, project reports and CMA data, fund-raising, mergers, restructuring, succession and SME IPO readiness.',
    lede: 'Transactions are decided on numbers that someone has tested. We value, diligence, structure and document, so that the decision is made with the facts in view.',
    intro: [
      'Raising money, buying a business, bringing in a partner or handing a company to the next generation each change who owns what, and each carries tax, company-law and FEMA consequences that are far easier to plan than to repair.',
      'We support promoters, investors, lenders and family businesses with valuations, financial and tax due diligence, bank-finance documentation, fund-raising compliance, group restructuring and succession planning, working with registered valuers, Company Secretaries and advocates where the engagement requires them.'
    ],
    scope: [
      'Business and share valuation for tax, FEMA and commercial use',
      'Financial and tax due diligence',
      'Project reports and CMA data for bank finance',
      'Fund-raising support: cap tables, ESOPs and investor compliance',
      'Mergers, demergers and group restructuring',
      'Family-business succession and holding structures',
      'SME IPO readiness and listing support'
    ],
    approach: [
      { title: 'Start with the decision', text: 'We ask what the report will be used for and who will rely on it. That fixes the valuation standard, the diligence scope and the level of detail.' },
      { title: 'Test, do not restate', text: 'Diligence traces reported numbers to bank statements, contracts, tax filings and statutory records, and quantifies what does not agree.' },
      { title: 'Model the tax before the deal', text: 'Alternative structures are compared for income-tax, GST, stamp-duty and FEMA cost before term sheets are signed.' },
      { title: 'Carry it through to closing', text: 'After the advice come the filings: allotment returns, FEMA reporting, register updates and tax disclosures, tracked to completion.' }
    ],
    deliverables: [
      'Valuation report stating purpose, method, assumptions and limitations',
      'Due-diligence report with quantified findings and a red-flag summary',
      'Project report and CMA data in the lender’s format',
      'Cap table, ESOP workings and investor-compliance checklist',
      'Restructuring or succession memo with a step plan and tax analysis'
    ],
    triggers: [
      'You are issuing shares, granting ESOPs or admitting an investor',
      'You are buying or selling a business or a significant stake',
      'A bank has asked for a project report or CMA data',
      'The family wants to separate ownership, management and succession',
      'You are considering an SME listing in the next two or three years'
    ],
    faqs: [
      { q: 'When is a valuation report required?', a: 'Commonly when a company issues or transfers shares, under the Companies Act, income-tax rules and FEMA pricing guidelines; for ESOP accounting and perquisite tax; for mergers and restructuring; and for commercial negotiations. The law that triggers the valuation decides who can sign it, for example a registered valuer, a merchant banker or a chartered accountant.' },
      { q: 'What does financial due diligence cover?', a: 'Quality of earnings, working capital, debt and debt-like items, contingent liabilities, related-party transactions, tax and statutory compliance, and the reliability of the accounting records. The scope is agreed with the investor or lender at the outset.' },
      { q: 'What is CMA data?', a: 'Credit Monitoring Arrangement data is the set of statements banks use to assess working-capital and term-loan proposals: operating statement, balance-sheet analysis, working-capital computation, maximum permissible bank finance and fund-flow, for past and projected years.' },
      { q: 'How early should succession planning start?', a: 'Well before it is needed. Wills, family arrangements, HUF and holding structures and shareholder agreements are simplest to put in place while the founders are active and the family agrees on the outline.' }
    ],
    related: ['corporate-roc-compliance', 'fema-international-nri', 'accounting-mis-virtual-cfo'],
    tags: ['advisory', 'start-ups']
  },
  {
    slug: 'fema-international-nri',
    num: '07',
    icon: 'globe',
    title: 'FEMA, International & NRI',
    short: 'Cross-border investment, remittances and NRI tax.',
    forWhom: 'For NRIs, foreign investors and Indian companies going global',
    metaDescription: 'FDI reporting (FC-GPR, FC-TRS, FLA), ODI compliance, foreign-remittance certification, NRI returns, property sales, repatriation, DTAA relief and transfer pricing.',
    lede: 'Money that crosses a border is reported twice: once to the tax department and once under FEMA. We handle both sides, for people and for companies.',
    intro: [
      'Cross-border work is deadline-driven and unforgiving of afterthoughts. Foreign investment has to be reported within fixed windows, remittances need the right certificate before the bank will act, and an NRI’s tax position turns on a day-count that is easy to get wrong.',
      'We advise NRIs, foreign investors and Indian companies with overseas plans on FEMA reporting, residential status, treaty relief, property transactions, repatriation and transfer pricing. Returns, refunds and notices for clients abroad are handled remotely, end to end.'
    ],
    scope: [
      'FDI reporting: FC-GPR, FC-TRS and the annual FLA return',
      'Overseas direct investment (ODI) compliance',
      'Foreign-remittance certification and compliance',
      'NRI returns, property sales, TDS refunds and repatriation',
      'Residential status and treaty (DTAA) relief',
      'Transfer-pricing documentation and accountant’s reports',
      'India-entry set-up for foreign companies'
    ],
    approach: [
      { title: 'Settle residential status first', text: 'Days of stay, income levels and treaty tie-breakers are worked out before any other advice, because everything else follows from the answer.' },
      { title: 'Report inside the FEMA window', text: 'Share allotments and transfers involving non-residents are reported through the RBI’s FIRMS portal within the prescribed time, with valuation and KYC documents ready beforehand.' },
      { title: 'Plan the TDS before the sale', text: 'Where an NRI is selling property, a lower-deduction certificate is applied for early so that tax is withheld on the gain and not on the full sale price.' },
      { title: 'Work across time zones', text: 'Documents are exchanged through secure folders, meetings are held online and filings are completed without the client needing to travel.' }
    ],
    deliverables: [
      'Filed FC-GPR, FC-TRS, FLA and ODI forms with acknowledgements',
      'Forms 15CA and 15CB for foreign remittances',
      'NRI return with computation, treaty workings and refund tracking',
      'Lower-deduction certificate application and follow-up',
      'Transfer-pricing documentation and the accountant’s report'
    ],
    triggers: [
      'You have moved abroad, or returned to India, during the year',
      'You are an NRI selling property or inheriting assets in India',
      'Your company is receiving foreign investment or investing overseas',
      'A bank has asked for Form 15CB before making a remittance',
      'You have transactions with a group company outside India'
    ],
    faqs: [
      { q: 'When must foreign investment be reported?', a: 'An Indian company that allots shares to a non-resident reports it in Form FC-GPR within 30 days of allotment. A transfer of shares between a resident and a non-resident is reported in Form FC-TRS within 60 days. Companies with foreign investment also file the annual FLA return with the RBI by 15 July.' },
      { q: 'How is an NRI taxed in India?', a: 'A non-resident is taxed in India on income that is received or arises in India, such as rent, capital gains on Indian assets and interest on NRO accounts. Residential status is determined each year from the number of days spent in India, and a tax treaty may reduce the tax or allow a credit in the country of residence.' },
      { q: 'Why is so much TDS deducted when an NRI sells property?', a: 'The buyer must withhold tax at the rates in force on the amount paid to a non-resident seller. Unless the seller obtains a lower-deduction certificate from the tax department beforehand, tax is often withheld on the entire sale consideration and not just on the gain, and the excess comes back only as a refund.' },
      { q: 'How much can an NRI repatriate?', a: 'Under current rules, balances in an NRO account, including sale proceeds of assets, can be remitted abroad up to USD 1 million per financial year, subject to payment of taxes and documentation such as Forms 15CA and 15CB. NRE and FCNR balances are freely repatriable.' }
    ],
    related: ['direct-taxation', 'advisory-transactions', 'corporate-roc-compliance'],
    tags: ['nri', 'fema']
  },
  {
    slug: 'risk-forensic-governance',
    num: '08',
    icon: 'shield',
    title: 'Risk, Forensic & Governance',
    short: 'Controls, investigations, ESG and new-law readiness.',
    forWhom: 'For boards, promoters, audit committees and lenders',
    metaDescription: 'Risk-based internal audit, SOPs and delegation of authority, fraud investigation, Labour Codes transition, DPDP Act readiness, ESG and BRSR reporting support.',
    lede: 'Controls are what stand between a business and its worst week. We design them, test them, and investigate when something has gone wrong.',
    intro: [
      'Three sets of rules arrived close together: four Labour Codes in force from 21 November 2025, data-protection rules notified in November 2025 with full obligations from 13 May 2027, and widening expectations on ESG reporting. Each one reaches into payroll, finance and HR data.',
      'We run risk-based internal audits, write SOPs and delegation-of-authority matrices, investigate suspected fraud, and help finance and HR teams get ready for new law. Boards and audit committees receive reporting they can act on.'
    ],
    scope: [
      'Risk-based internal audit and control design',
      'SOPs, delegation-of-authority and policy manuals',
      'Fraud investigation and forensic accounting',
      'Labour Codes transition: payroll and wage-structure review',
      'DPDP Act readiness for finance and HR data',
      'ESG and BRSR reporting support',
      'Board and audit-committee reporting packs'
    ],
    approach: [
      { title: 'Rank the risks', text: 'An annual plan is built from a risk assessment of each process, so that audit time goes where a failure would cost the most.' },
      { title: 'Follow the transaction', text: 'Testing walks through real transactions from request to payment, and compares what the SOP says with what the system allows.' },
      { title: 'Evidence that holds up', text: 'Investigations preserve documents and data, record interviews and separate fact from inference, so that findings can be relied on by a board, an insurer or a court.' },
      { title: 'Readiness as a dated plan', text: 'For new laws we produce a gap list with owners and dates: what changes in payroll, which data needs notices or consent, and which contracts need amendment.' }
    ],
    deliverables: [
      'Risk register and annual internal-audit plan',
      'Internal-audit reports with rated findings and agreed actions',
      'SOPs, policy manuals and a delegation-of-authority matrix',
      'Investigation report with supporting evidence',
      'Labour Codes and DPDP gap assessments with action plans'
    ],
    triggers: [
      'The business has grown faster than its controls',
      'Stock, cash or vendor payments show unexplained differences',
      'A whistle-blower complaint or suspected fraud needs independent review',
      'Salary structures have not been reviewed since the Labour Codes took effect',
      'You hold employee, customer or vendor personal data and have no DPDP plan'
    ],
    faqs: [
      { q: 'Which companies need an internal audit?', a: 'The Companies Act requires an internal auditor for listed companies and for unlisted public and private companies above prescribed thresholds of turnover, borrowings, paid-up capital or deposits. Many companies below those limits commission one voluntarily, because lenders, investors and audit committees expect it.' },
      { q: 'How do the Labour Codes affect payroll?', a: 'The four codes took effect on 21 November 2025. The most significant payroll change is a common definition of wages: where excluded allowances exceed half of total remuneration, the excess is treated as wages. That can increase the base for provident fund, gratuity and other benefits, so salary structures need review.' },
      { q: 'Why does the DPDP Act concern the finance team?', a: 'Finance and HR hold large volumes of personal data: payroll records, bank details, identity documents, vendor and customer KYC. The Digital Personal Data Protection Act and its rules require notice, a lawful basis, security safeguards, retention limits and breach reporting for such data. All obligations and penalties apply from 13 May 2027.' },
      { q: 'What is BRSR?', a: 'Business Responsibility and Sustainability Reporting is SEBI’s ESG disclosure framework, mandatory for the largest listed companies by market capitalisation. Its value-chain disclosures increasingly reach unlisted suppliers and customers of those companies.' }
    ],
    related: ['audit-assurance', 'accounting-mis-virtual-cfo', 'corporate-roc-compliance'],
    tags: ['risk', 'labour-codes', 'dpdp']
  }
];

export const serviceBySlug = Object.fromEntries(services.map((s) => [s.slug, s]));
