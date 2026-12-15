import logo from '@/assets/vendycalc-logo.png.asset.json';
import { PayoffSummary } from '@/components/calculator-payoff';
import { groups, type Fields } from '@/components/calculator-fields';
import { commissionMessage, dollars, inputNumber, percentage, resultMessages, salesScenarios, type CalculatorResult, type PayoffResult } from '@/lib/vending-calculator';

/** Compact data-driven report includes fields hidden by collapsed accordions. */
export function CalculatorPrintReport({ values, result, name, isExample, missing, payoff, price }: { values: Fields; result: CalculatorResult; name: string; isExample: boolean; missing: string[]; payoff: PayoffResult; price: string }) {
  const messages = resultMessages(result, missing);
  const metrics = [
    ['Monthly sales', dollars(result.sales)], ['Total monthly costs', dollars(result.costs)], ['Profit margin', percentage(result.margin)],
    ['Monthly dollar costs', dollars(result.monthlyCosts)], ['Costs that rise with sales', percentage(result.variableRate)], ['Yearly profit', dollars(result.yearly)],
    ['Sales to cover monthly costs', messages.breakEven], ['Startup total', dollars(result.startup)], ['Remaining startup cost', dollars(result.remainingStartup)],
    ['Earn-back time', messages.payback], ['First-month cash', dollars(result.firstMonthCash)], ['Highest commission you can afford', commissionMessage(result.maxCommission)],
    ...(result.profitPerVisit === null ? [] : [['Profit per restock visit', dollars(result.profitPerVisit)]]),
    ...(result.profitPerHour === null ? [] : [['Profit per hour', dollars(result.profitPerHour)]]),
  ];
  return <article className="calculator-print-report hidden print:block" aria-label="Printable calculator report">
    <div className="flex items-center justify-between gap-4"><img src={logo.url} alt="VendyCalc" width={1320} height={269} className="h-auto w-[160px]" /><h1 className="text-lg font-semibold">Calculator report</h1></div>
    {name && <p className="mt-2 break-words font-semibold">Machine name or location: {name}</p>}
    {isExample && <p>Example numbers</p>}
    <section className="report-section"><h2 className="text-lg font-semibold">Monthly profit: <span className={result.profit < 0 ? 'text-destructive' : 'text-primary'}>{dollars(result.profit)}</span></h2>
      {messages.warning && <p className="mt-1">{messages.warning}</p>}
      <PayoffSummary payoff={payoff} />
      <dl className="report-metrics">{metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>)}</dl>
      <p className="mt-1">First-month cash excludes product cost and spoilage.</p>
    </section>
    <section className="report-section"><h2 className="font-semibold">What if sales change?</h2><div className="grid grid-cols-3 gap-3">{salesScenarios(result).map(item => <p key={item.factor}>{item.factor * 100}% sales: {dollars(item.sales)}<br />Profit: {dollars(item.profit)}<br />Earn-back: {item.earnBack}</p>)}</div></section>
    {result.expenses.length > 0 && <section className="report-section"><h2 className="font-semibold">Monthly expenses</h2><dl className="report-expenses">{result.expenses.map(item => <div key={item.label} className="flex justify-between gap-2"><dt>{item.label}</dt><dd className="font-medium tabular-nums">{dollars(item.amount)}</dd></div>)}</dl></section>}
    <section className="report-section"><h2 className="font-semibold">Inputs</h2><p>Sales period: {values['salesPeriod'] === 'weekly' ? 'Weekly (× 52 ÷ 12 for monthly)' : 'Monthly'} · Earn-back months: {payoff.months ?? 'Invalid'} · Average price per item: {price ? dollars(inputNumber(price)) : 'Not entered'}</p>
      <dl className="report-inputs">{groups.flatMap(group => group.fields).map(field => <div key={field.key} className="flex justify-between gap-3"><dt>{field.label}</dt><dd className="shrink-0 font-medium tabular-nums">{field.unit === '%' ? `${inputNumber(values[field.key], true)}%` : field.unit === '$' ? dollars(inputNumber(values[field.key])) : inputNumber(values[field.key])}</dd></div>)}</dl>
      <p className="mt-2">Sales tax: {values['taxEnabled'] === 'yes' ? 'On' : 'Off'} · Sales include tax? {values['taxIncluded'] === 'no' ? 'No' : 'Yes'} · Tax rate: {inputNumber(values['taxRate'], true)}% · Taxable share: {inputNumber(values['taxShare'], true)}%</p>
      {values['taxEnabled'] === 'yes' && <p>Tax rules vary. Check your state's revenue department.</p>}
    </section>
    <p className="mt-2">One machine. All costs monthly, except startup costs. Estimates only. Excludes income taxes. Use the sales tax option if your sales include tax.</p>
  </article>;
}
