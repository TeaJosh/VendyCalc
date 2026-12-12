/** Pure calculations for exactly one machine. Values are unrounded until display. */
export type CalculatorInput = Record<string, string | number>;
export const example: CalculatorInput = { sales: 1000, product: 40, spoilage: 5, commission: 10, cashless: 50, processing: 6, readerFee: 10, fuel: 20, repairs: 20, machine: 2000, delivery: 200 };
export function inputNumber(value: string | number | undefined, percent = false): number {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? Math.min(percent ? 100 : Infinity, Math.max(0, number)) : 0;
}
export function calculate(input: CalculatorInput) {
  const n = (key: string) => inputNumber(input[key]);
  const rate = (key: string) => inputNumber(input[key], true) / 100;
  const sales = n('sales');
  const product = sales * rate('product');
  const spoilage = product * rate('spoilage');
  const commission = sales * rate('commission');
  const processing = sales * rate('cashless') * rate('processing');
  const monthlyItems = [ ['readerFee', 'Card reader fee'], ['fuel', 'Fuel'], ['labor', 'Labor'], ['electricity', 'Electricity'], ['repairs', 'Repairs'], ['insurance', 'Insurance'], ['financing', 'Machine financing'] ] as const;
  const monthlyCosts = monthlyItems.reduce((sum, [key]) => sum + n(key), 0);
  const costs = product + spoilage + commission + processing + monthlyCosts;
  const profit = sales - costs;
  const variableRate = rate('product') * (1 + rate('spoilage')) + rate('commission') + rate('cashless') * rate('processing');
  const startup = ['machine', 'delivery', 'installation', 'readerPurchase', 'inventory', 'permits'].reduce((sum, key) => sum + n(key), 0);
  const expenses = [{ label: 'Product cost', amount: product }, { label: 'Spoilage', amount: spoilage }, { label: 'Location commission', amount: commission }, { label: 'Card processing', amount: processing }, ...monthlyItems.map(([key, label]) => ({ label, amount: n(key) }))].filter(item => item.amount > 0).sort((a,b) => b.amount - a.amount);
  return { sales, product, spoilage, commission, processing, monthlyCosts, costs, profit, margin: sales > 0 ? profit / sales : 0, yearly: profit * 12, variableRate, breakEven: variableRate >= 1 ? null : monthlyCosts / (1 - variableRate), startup, payback: profit <= 0 ? null : startup / profit, firstMonthCash: startup + monthlyCosts + commission + processing, expenses };
}
export type CalculatorResult = ReturnType<typeof calculate>;
export const dollars = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Object.is(value, -0) ? 0 : value);
export const percentage = (value: number) => new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 }).format(value);
export const months = (value: number) => `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value)} months`;

/** Missing means never entered (or cleared), not an explicitly entered zero. */
export function missingCostSections(input: CalculatorInput): string[] {
  const sections = [
    ['product', ['product', 'spoilage']],
    ['fees', ['commission', 'cashless', 'processing', 'readerFee']],
    ['operating', ['fuel', 'labor', 'electricity', 'repairs', 'insurance', 'financing']],
    ['startup', ['machine', 'delivery', 'installation', 'readerPurchase', 'inventory', 'permits']],
  ] as const;
  return sections.filter(([, keys]) => keys.every(key => input[key] === undefined || String(input[key]).trim() === '')).map(([label]) => label);
}
export function resultMessages(result: CalculatorResult, missing: string[]) {
  return {
    breakEven: result.variableRate >= 1 ? 'Cannot break even.' : result.monthlyCosts === 0 ? 'Add monthly costs to see break-even.' : dollars(result.breakEven ?? 0),
    payback: result.startup === 0 ? 'Add startup costs to see payback.' : result.profit <= 0 ? 'Does not pay back.' : months(result.payback ?? 0),
    warning: missing.length ? `No ${new Intl.ListFormat('en-US', { style: 'long', type: 'conjunction' }).format(missing)} costs entered. Profit may look higher than it really is.` : null,
  };
}
