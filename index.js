function sumItems(items = []) {
  return items.reduce((acc, item) => {
    const val = Number(item?.amount ?? 0);
    if (!Number.isFinite(val)) throw new TypeError(`Invalid numeric amount for "${item?.label || 'line item'}"`);
    return acc + val;
  }, 0);
}

const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const pct = (part, whole) => (whole === 0 ? 0 : r2((part / whole) * 100));

/**
 * Compute a structured Profit & Loss (Income Statement) summary.
 * @param {object} input
 * @param {Array<{label: string, amount: number}>} input.revenue
 * @param {Array<{label: string, amount: number}>} [input.cogs]
 * @param {Array<{label: string, amount: number}>} [input.opex]
 * @param {number} [input.depreciationAmortization=0]
 * @param {number} [input.interestExpense=0]
 * @param {number} [input.taxRate=0] - Decimal tax rate (e.g. 0.21 for 21%) applied only when pre-tax income > 0
 */
export function calculatePnL({
  revenue = [],
  cogs = [],
  opex = [],
  depreciationAmortization = 0,
  interestExpense = 0,
  taxRate = 0,
}) {
  if (taxRate < 0 || taxRate > 1) throw new RangeError('taxRate must be between 0 and 1');
  const totalRevenue = r2(sumItems(revenue));
  const totalCogs = r2(sumItems(cogs));
  const grossProfit = r2(totalRevenue - totalCogs);
  const totalOpex = r2(sumItems(opex));
  const ebitda = r2(grossProfit - totalOpex);
  const operatingIncome = r2(ebitda - depreciationAmortization);
  const preTaxIncome = r2(operatingIncome - interestExpense);
  const estimatedTax = preTaxIncome > 0 ? r2(preTaxIncome * taxRate) : 0;
  const netIncome = r2(preTaxIncome - estimatedTax);

  return {
    totals: {
      revenue: totalRevenue,
      cogs: totalCogs,
      grossProfit,
      opex: totalOpex,
      ebitda,
      depreciationAmortization: r2(depreciationAmortization),
      operatingIncome,
      interestExpense: r2(interestExpense),
      preTaxIncome,
      estimatedTax,
      netIncome,
    },
    marginsPct: {
      grossMargin: pct(grossProfit, totalRevenue),
      ebitdaMargin: pct(ebitda, totalRevenue),
      operatingMargin: pct(operatingIncome, totalRevenue),
      netMargin: pct(netIncome, totalRevenue),
    },
  };
}

/**
 * Render a P&L calculation result as an RFC 4180 CSV string.
 */
export function pnlToCsv(result, periodLabel = 'Current Period') {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const t = result.totals;
  const m = result.marginsPct;
  const rows = [
    ['Line Item', periodLabel, '% of Revenue'],
    ['Total Revenue', t.revenue.toFixed(2), '100.00%'],
    ['Cost of Goods Sold (COGS)', t.cogs.toFixed(2), `${pct(t.cogs, t.revenue).toFixed(2)}%`],
    ['Gross Profit', t.grossProfit.toFixed(2), `${m.grossMargin.toFixed(2)}%`],
    ['Operating Expenses (OpEx)', t.opex.toFixed(2), `${pct(t.opex, t.revenue).toFixed(2)}%`],
    ['EBITDA', t.ebitda.toFixed(2), `${m.ebitdaMargin.toFixed(2)}%`],
    ['Operating Income (EBIT)', t.operatingIncome.toFixed(2), `${m.operatingMargin.toFixed(2)}%`],
    ['Pre-Tax Income', t.preTaxIncome.toFixed(2), `${pct(t.preTaxIncome, t.revenue).toFixed(2)}%`],
    ['Estimated Tax', t.estimatedTax.toFixed(2), `${pct(t.estimatedTax, t.revenue).toFixed(2)}%`],
    ['Net Income', t.netIncome.toFixed(2), `${m.netMargin.toFixed(2)}%`],
  ];
  return rows.map((r) => r.map(esc).join(',')).join('\n') + '\n';
}
