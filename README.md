# pnl-statement-calc

Zero-dependency TypeScript/ESM Profit & Loss (P&L) statement calculator for computing Gross Profit, EBITDA, EBIT, Net Income, percentage margins, and RFC 4180 CSV exports.

Built alongside the free browser P&L builder at [profitandlossstatementtemplate.com](https://profitandlossstatementtemplate.com).

## Install

```bash
npm install pnl-statement-calc
```

## Usage

```js
import { calculatePnL, pnlToCsv } from 'pnl-statement-calc';

const report = calculatePnL({
  revenue: [{ label: 'Product Sales', amount: 60000 }],
  cogs: [{ label: 'Materials & Hosting', amount: 12000 }],
  opex: [{ label: 'Payroll', amount: 22000 }, { label: 'Marketing', amount: 6000 }],
  taxRate: 0.25,
});

console.log(report.marginsPct); // { grossMargin: 80, ebitdaMargin: 33.33, ... }
console.log(pnlToCsv(report, 'Q4 2026'));
```

## License

MIT
