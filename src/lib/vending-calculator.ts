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
  const sales = n('sales') * (input['salesPeriod'] === 'weekly' ? 52 / 12 : 1);
  const taxRate = input['taxEnabled'] === 'yes' && input['taxIncluded'] !== 'no' ? rate('taxShare') * rate('taxRate') / (1 + rate('taxRate')) : 0;
  const tax = sales * taxRate;
  const product = sales * rate('product');
  const spoilage = product * rate('spoilage');
  const commission = sales * rate('commission');
  const processing = sales * rate('cashless') * rate('processing');
  const monthlyItems = [ ['locationFee', 'Flat location fee'], ['readerFee', 'Card reader fee'], ['fuel', 'Fuel'], ['labor', 'Labor'], ['electricity', 'Electricity'], ['repairs', 'Repairs'], ['insurance', 'Insurance'], ['financing', 'Machine financing'] ] as const;
  const monthlyCosts = monthlyItems.reduce((sum, [key]) => sum + n(key), 0);
  const costs = product + spoilage + commission + processing + tax + monthlyCosts;
  const profit = sales - costs;
  const variableRate = rate('product') * (1 + rate('spoilage')) + rate('commission') + rate('cashless') * rate('processing') + taxRate;
  const startup = ['machine', 'delivery', 'installation', 'readerPurchase', 'inventory', 'permits'].reduce((sum, key) => sum + n(key), 0);
  const remainingStartup = Math.max(0, startup - n('earnedBack'));
  const maxCommission = sales > 0 ? (sales - product - spoilage - processing - tax - monthlyCosts - n('targetProfit')) / sales : null;
  const expenses = [{ label: 'Sales tax', amount: tax }, { label: 'Product cost', amount: product }, { label: 'Spoilage', amount: spoilage }, { label: 'Location commission', amount: commission }, { label: 'Card processing', amount: processing }, ...monthlyItems.map(([key, label]) => ({ label, amount: n(key) }))].filter(item => item.amount > 0).sort((a,b) => b.amount - a.amount);
  return { sales, tax, taxRate, remainingStartup, maxCommission, profitPerVisit: n('visits') > 0 ? profit / n('visits') : null, profitPerHour: n('hours') > 0 ? profit / n('hours') : null, product, spoilage, commission, processing, monthlyCosts, costs, profit, margin: sales > 0 ? profit / sales : 0, yearly: profit * 12, variableRate, breakEven: variableRate >= 1 ? null : monthlyCosts / (1 - variableRate), startup, payback: profit <= 0 ? null : remainingStartup / profit, firstMonthCash: startup + monthlyCosts + commission + processing, expenses };
}
export type CalculatorResult = ReturnType<typeof calculate>;
export const dollars = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Object.is(value, -0) ? 0 : value);
export const percentage = (value: number) => new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 }).format(value);
export const months = (value: number) => `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value)} ${value === 1 ? 'month' : 'months'}`;

/** Missing means never entered (or cleared), not an explicitly entered zero. */
export function missingCostSections(input: CalculatorInput): string[] {
  const sections = [
    ['product', ['product', 'spoilage']],
    ['fees', ['commission', 'cashless', 'processing', 'readerFee', 'locationFee']],
    ['operating', ['fuel', 'labor', 'electricity', 'repairs', 'insurance', 'financing']],
    ['startup', ['machine', 'delivery', 'installation', 'readerPurchase', 'inventory', 'permits']],
  ] as const;
  return sections.filter(([, keys]) => keys.every(key => input[key] === undefined || String(input[key]).trim() === '')).map(([label]) => label);
}
export function resultMessages(result: CalculatorResult, missing: string[]) {
  return {
    breakEven: result.variableRate >= 1 ? 'Cannot break even.' : result.monthlyCosts === 0 ? 'Add monthly costs to see break-even.' : dollars(result.breakEven ?? 0),
    payback: result.startup === 0 ? 'Add startup costs to see earn-back time.' : result.remainingStartup === 0 ? 'Startup cost earned back' : result.profit <= 0 ? 'Does not earn back startup cost.' : months(result.payback ?? 0),
    warning: missing.length ? `No ${new Intl.ListFormat('en-US', { style: 'long', type: 'conjunction' }).format(missing)} costs entered. Profit may look higher than it really is.` : null,
  };
}

/** Payoff targets do not depend on entered sales. Invalid months never produce a target. */
export function payoffMonths(value: string | number): number | null {
  if (String(value).trim() === '') return null;
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 120 ? number : null;
}
export function calculatePayoff(result: CalculatorResult, monthsValue: string | number, price: string | number, salesEntered: boolean) {
  const months = payoffMonths(monthsValue);
  const message = months === null ? 'Enter a whole number from 1 to 120' : result.startup === 0 ? 'Add startup costs to see your earn-back target.' : result.remainingStartup === 0 ? 'Startup cost earned back' : result.variableRate >= 1 ? 'Cannot earn back your startup cost at these rates.' : null;
  const target = message === null && months !== null ? (result.monthlyCosts + result.remainingStartup / months) / (1 - result.variableRate) : null;
  const itemPrice = inputNumber(price);
  return { months, message, target, keptPerItem: itemPrice > 0 ? itemPrice * (1 - result.variableRate) : null, itemsPerMonth: target !== null && itemPrice > 0 ? target / itemPrice : null, itemsPerDay: target !== null && itemPrice > 0 ? target / itemPrice / 30.4 : null, difference: target !== null && salesEntered ? result.sales - target : null };
}
export type PayoffResult = ReturnType<typeof calculatePayoff>;
export function payoffComparison(difference: number): string {
  return `You're ${dollars(Math.abs(difference))} ${difference >= 0 ? 'above target' : 'short of target'}`;
}

/** Scenarios keep fixed costs and remaining startup unchanged. */
export function salesScenarios(result: CalculatorResult) {
  return [0.75, 1, 1.25].map(factor => {
    const sales = result.sales * factor;
    const profit = sales * (1 - result.variableRate) - result.monthlyCosts;
    const earnBack = result.startup === 0 ? 'Add startup costs.' : result.remainingStartup === 0 ? 'Startup cost earned back' : profit <= 0 ? 'Does not earn back startup cost.' : months(result.remainingStartup / profit);
    return { factor, sales, profit, earnBack };
  });
}

export function commissionMessage(rate: number | null): string {
  return rate === null ? 'Enter sales to see this.' : rate < 0 ? 'Target not reachable' : new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(rate);
}
export function canPrintResults(result: CalculatorResult): boolean { return result.sales > 0; }
