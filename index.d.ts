export interface LineItem {
  label: string;
  amount: number;
}

export interface PnLInput {
  revenue: LineItem[];
  cogs?: LineItem[];
  opex?: LineItem[];
  depreciationAmortization?: number;
  interestExpense?: number;
  taxRate?: number;
}

export interface PnLResult {
  totals: {
    revenue: number;
    cogs: number;
    grossProfit: number;
    opex: number;
    ebitda: number;
    depreciationAmortization: number;
    operatingIncome: number;
    interestExpense: number;
    preTaxIncome: number;
    estimatedTax: number;
    netIncome: number;
  };
  marginsPct: {
    grossMargin: number;
    ebitdaMargin: number;
    operatingMargin: number;
    netMargin: number;
  };
}

export function calculatePnL(input: PnLInput): PnLResult;
export function pnlToCsv(result: PnLResult, periodLabel?: string): string;
