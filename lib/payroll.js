export const PERIODS = {
  year: { label: "Per year", n: 1 },
  month: { label: "Per month", n: 12 },
  week: { label: "Per week", n: 52 },
};

function progressive(amount, bands) {
  let tax = 0;
  let prev = 0;
  for (const band of bands) {
    if (amount <= prev) break;
    tax += (Math.min(amount, band.upTo) - prev) * band.rate;
    prev = band.upTo;
  }
  return tax;
}

function finish(gross, items, info) {
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  return { items, info, net: gross - total };
}

/* ---------- Kenya (monthly rules, annualised) ---------- */
const KE_BANDS = [
  { upTo: 24000, rate: 0.1 },
  { upTo: 32333, rate: 0.25 },
  { upTo: 500000, rate: 0.3 },
  { upTo: 800000, rate: 0.325 },
  { upTo: Infinity, rate: 0.35 },
];

function kenya(annualGross) {
  if (!(annualGross > 0)) return finish(0, [], []);
  const g = annualGross / 12;
  const nssf = 0.06 * Math.min(g, 108000);
  const shif = Math.max(300, 0.0275 * g);
  const ahl = 0.015 * g;
  const taxable = Math.max(0, g - nssf - shif - ahl);
  const before = progressive(taxable, KE_BANDS);
  const paye = Math.max(0, before - 2400);
  return finish(
    annualGross,
    [
      { label: "NSSF (6%, capped)", amount: nssf * 12 },
      { label: "SHIF (2.75%)", amount: shif * 12 },
      { label: "Affordable Housing Levy (1.5%)", amount: ahl * 12 },
      { label: "PAYE after relief", amount: paye * 12 },
    ],
    [
      { label: "Taxable pay", amount: taxable * 12 },
      { label: "PAYE before personal relief", amount: before * 12 },
    ]
  );
}

/* ---------- United Kingdom 2026/27 (England, Wales, Northern Ireland) ---------- */
const UK_BANDS = [
  { upTo: 37700, rate: 0.2 },
  { upTo: 125140, rate: 0.4 },
  { upTo: Infinity, rate: 0.45 },
];
const UK_PLANS = { plan1: 26900, plan2: 29385, plan4: 33795, plan5: 25000 };

function uk(g, opts = {}) {
  if (!(g > 0)) return finish(0, [], []);
  const allowance = g > 100000 ? Math.max(0, 12570 - (g - 100000) / 2) : 12570;
  const taxable = Math.max(0, g - allowance);
  const tax = progressive(taxable, UK_BANDS);
  const ni =
    0.08 * Math.max(0, Math.min(g, 50270) - 12570) +
    0.02 * Math.max(0, g - 50270);
  let loan = 0;
  if (UK_PLANS[opts.studentPlan]) {
    loan += 0.09 * Math.max(0, g - UK_PLANS[opts.studentPlan]);
  }
  if (opts.postgrad) loan += 0.06 * Math.max(0, g - 21000);
  const items = [
    { label: "Income tax", amount: tax },
    { label: "National Insurance", amount: ni },
  ];
  if (loan > 0) items.push({ label: "Student loan repayment", amount: loan });
  return finish(g, items, [
    { label: "Personal allowance used", amount: Math.min(allowance, g) },
    { label: "Taxable income", amount: taxable },
  ]);
}

/* ---------- Australia 2026-27 (resident) ---------- */
const AU_BANDS = [
  { upTo: 18200, rate: 0 },
  { upTo: 45000, rate: 0.15 },
  { upTo: 135000, rate: 0.3 },
  { upTo: 190000, rate: 0.37 },
  { upTo: Infinity, rate: 0.45 },
];

function lito(t) {
  if (t <= 37500) return 700;
  if (t <= 45000) return 700 - 0.05 * (t - 37500);
  if (t <= 66667) return 325 - 0.015 * (t - 45000);
  return 0;
}

function medicare(t) {
  if (t <= 28011) return 0;
  if (t <= 35013) return 0.1 * (t - 28011);
  return 0.02 * t;
}

function au(g, opts = {}) {
  if (!(g > 0)) return finish(0, [], []);
  const deduction = opts.workDeduction ? Math.min(1000, g) : 0;
  const taxable = g - deduction;
  const before = progressive(taxable, AU_BANDS);
  const offset = Math.min(before, lito(taxable));
  const info = [{ label: "Taxable income", amount: taxable }];
  if (offset > 0) info.push({ label: "Low income tax offset included", amount: offset });
  return finish(
    g,
    [
      { label: "Income tax", amount: before - offset },
      { label: "Medicare levy (2%)", amount: medicare(taxable) },
    ],
    info
  );
}

/* ---------- Country registry ---------- */
export const COUNTRIES = {
  KE: {
    code: "KE",
    name: "Kenya",
    currency: "KES",
    locale: "en-KE",
    slug: "kenya-paye-calculator",
    defaultPeriod: "month",
    defaultAmount: 100000,
    verified: "Dec 2026",
    calc: kenya,
    extras: [],
    notes: [
      "Uses NSSF Year 4 limits (6% up to KES 108,000), SHIF at 2.75% (minimum KES 300), the 1.5% Housing Levy and KES 2,400 monthly personal relief.",
      "Does not include insurance relief, mortgage interest relief or pension contributions.",
    ],
  },
  GB: {
    code: "GB",
    name: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    slug: "uk-take-home-pay-calculator",
    defaultPeriod: "year",
    defaultAmount: 45000,
    verified: "Dec 2026",
    calc: uk,
    extras: [
      {
        key: "studentPlan",
        type: "select",
        label: "Student loan plan",
        options: [
          { value: "none", label: "No student loan" },
          { value: "plan1", label: "Plan 1 (threshold 26,900)" },
          { value: "plan2", label: "Plan 2 (threshold 29,385)" },
          { value: "plan4", label: "Plan 4 (threshold 33,795)" },
          { value: "plan5", label: "Plan 5 (threshold 25,000)" },
        ],
      },
      { key: "postgrad", type: "checkbox", label: "I also have a postgraduate loan (6% above 21,000)" },
    ],
    notes: [
      "2026/27 tax year rates for England, Wales and Northern Ireland. Scottish income tax rates are different and are not included.",
      "Does not include pension contributions, tax codes, benefits in kind or other allowances.",
    ],
  },
  AU: {
    code: "AU",
    name: "Australia",
    currency: "AUD",
    locale: "en-AU",
    slug: "australia-take-home-pay-calculator",
    defaultPeriod: "year",
    defaultAmount: 90000,
    verified: "Dec 2026",
    calc: au,
    extras: [
      {
        key: "workDeduction",
        type: "checkbox",
        label: "Apply the $1,000 standard work deduction (claimed on your tax return)",
      },
    ],
    notes: [
      "2026-27 resident tax rates plus the 2% Medicare levy (low-income reduction uses the latest published thresholds) and the low income tax offset.",
      "Does not include the Medicare levy surcharge, HELP repayments, or employer superannuation, which is paid on top of your salary.",
    ],
  },
};

export const COUNTRY_LIST = Object.values(COUNTRIES);
export const SLUG_TO_COUNTRY = Object.fromEntries(
  COUNTRY_LIST.map((c) => [c.slug, c.code])
);

export function solveGross(targetNet, calc, opts) {
  if (!(targetNet > 0)) return 0;
  let lo = 0;
  let hi = targetNet * 4 + 100000;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (calc(mid, opts).net < targetNet) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
