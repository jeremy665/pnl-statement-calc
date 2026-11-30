import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePnL, pnlToCsv } from './index.js';

test('calculates gross profit, EBITDA, net income, margins, and CSV cleanly', () => {
  const res = calculatePnL({
    revenue: [{ label: 'SaaS Subscriptions', amount: 50000 }, { label: 'Services', amount: 10000 }],
    cogs: [{ label: 'Hosting & APIs', amount: 12000 }],
    opex: [{ label: 'Payroll', amount: 22000 }, { label: 'Marketing', amount: 6000 }],
    taxRate: 0.25,
  });
  assert.equal(res.totals.revenue, 60000);
  assert.equal(res.totals.grossProfit, 48000);
  assert.equal(res.totals.ebitda, 20000);
  assert.equal(res.totals.estimatedTax, 5000);
  assert.equal(res.totals.netIncome, 15000);
  assert.equal(res.marginsPct.grossMargin, 80);
  assert.equal(res.marginsPct.netMargin, 25);
  const csv = pnlToCsv(res, 'Q4 2026');
  assert.match(csv, /"Net Income","15000\.00","25\.00%"/);
});
