import logo from '@/assets/vendycalc-logo.png.asset.json';
import { PayoffSummary } from '@/components/calculator-payoff';
import { groups, type Fields } from '@/components/calculator-fields';
import { commissionMessage, dollars, inputNumber, percentage, resultMessages, salesScenarios, periodSummary, reserveTools, targetMarginSales, longEarnBackWarning, improvementGains, months, type CalculatorResult, type PayoffResult } from '@/lib/vending-calculator';

/** Results-first report includes only nonzero inputs, regardless of accordion state. */
export function CalculatorPrintReport({ values, result, name, isExample, missing, payoff, price }: { values: Fields; result: CalculatorResult; name: string; isExample: boolean; missing: string[]; payoff: PayoffResult; price: string }) {
  const messages = resultMessages(result, missing);
  const summary = periodSummary(result, values['salesPeriod'] === 'weekly');
  const reserve = reserveTools(result, values);
  const margin = targetMarginSales(result, values);
  const warning = longEarnBackWarning(result.remainingStartup === 0 ? 0 : result.payback);
  const metrics = [
    [`${summary.label} sales`, dollars(summary.sales)], [`${summary.label} costs`, dollars(summary.costs)], ['Profit margin', percentage(result.margin)], ['Yearly profit', dollars(result.yearly)],
    ['Fixed monthly costs', dollars(result.monthlyCosts)], ['Costs that rise with sales', percentage(result.variableRate)], ['Sales to cover monthly costs', messages.breakEven], ['Startup total', dollars(result.startup)], ['Remaining startup cost', dollars(result.remainingStartup)],
    ['Earn-back time', messages.payback], ['First-month cash', dollars(result.firstMonthCash)], ['Highest commission you can afford', commissionMessage(result.maxCommission)],
    ...(result.profitPerVisit === null ? [] : [['Profit per restock visit', dollars(result.profitPerVisit)]]), ...(result.profitPerHour === null ? [] : [['Profit per hour', dollars(result.profitPerHour)]]),
  ];
  const insights = [
    ['Cash to have before you start', dollars(reserve.cashToHave)],
    ...(reserve.active ? [['Emergency reserve', reserve.fundingMonths !== null ? `Time to goal: ${reserve.status}` : reserve.status ?? '']] : []),
    ...(reserve.funding ? [['Monthly profit after set-aside', dollars(reserve.availableProfit)], ['Earn-back time after set-aside', result.startup === 0 ? 'Add startup costs.' : result.remainingStartup === 0 ? 'Startup cost earned back' : reserve.adjustedPayback === null ? 'Does not earn back startup cost.' : months(reserve.adjustedPayback)]] : []),
    ...(reserve.budgetBalance === null ? [] : [[reserve.budgetBalance < 0 ? 'Budget short' : 'Budget left', dollars(Math.abs(reserve.budgetBalance))]]),
    ...(values['targetMargin'] ? [['Sales needed for target margin', margin.message ?? `${dollars(margin.target ?? 0)} a month`]] : []),
    ...improvementGains(result, values).map(item => [item.label, `${dollars(periodSummary({ ...result, profit: item.gain }, values['salesPeriod'] === 'weekly').profit)} more ${summary.label.toLowerCase()} profit`]),
  ];
  return <article className="calculator-print-report hidden print:block" aria-label="Printable calculator report">
    <div className="flex items-center justify-between gap-4"><img src={logo.url} alt="VendyCalc" width={1320} height={269} className="h-auto w-[160px]" /><h1 className="text-lg font-semibold">Calculator report</h1></div>
    {name && <p className="mt-2 break-words font-semibold">Machine name or location: {name}</p>}{isExample && <p>Example numbers</p>}
    <section className="report-section"><PayoffSummary payoff={payoff} /></section>
    <section className="report-section"><h2 className="text-lg font-semibold">Summary</h2><p className="mt-2 text-lg font-semibold">{summary.label} profit: {dollars(summary.profit)}</p>{messages.warning && <p className="mt-2">{messages.warning}</p>}<p className="mt-2">Profit is before income taxes and your pay unless you enter labor.</p></section>
    <section className="report-section"><h2 className="font-semibold">Details</h2><dl className="report-metrics">{metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>)}</dl><p className="mt-2">First-month cash excludes product cost and spoilage.</p>{warning && <p className="mt-2">{warning}</p>}
      <dl className="print-insights mt-3">{insights.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className="font-semibold">{value}</dd></div>)}</dl>{reserve.warning && <p className="mt-2">{reserve.warning}</p>}{reserve.funding && longEarnBackWarning(reserve.adjustedPayback) && <p className="mt-2">After set-aside: {longEarnBackWarning(reserve.adjustedPayback)}</p>}
      <p className="mt-2">The most you can pay the location and still reach your target profit.</p>{reserve.active && <p className="mt-2">Reserve cash is for repairs, early restocking or surprise parts; separate from expenses and startup cost.</p>}{reserve.budgetBalance !== null && <p className="mt-2">Earning back startup costs is not the same as earning back your whole budget.</p>}
    </section>
    <section className="report-section"><h2 className="font-semibold">What if sales change? (monthly)</h2><div className="grid grid-cols-3 gap-3">{salesScenarios(result).map(item => <p key={item.factor}>{item.factor * 100}% sales: {dollars(item.sales)}<br />Profit: {dollars(item.profit)}<br />Earn-back: {item.earnBack}</p>)}</div></section>
    {result.expenses.length > 0 && <section className="report-section"><h2 className="font-semibold">Monthly expenses</h2><dl className="report-expenses">{result.expenses.map(item => <div key={item.label} className="flex justify-between gap-2"><dt>{item.label}</dt><dd className="font-medium tabular-nums">{dollars(item.amount)}</dd></div>)}</dl></section>}
    <section className="report-section"><h2 className="font-semibold">Nonzero inputs</h2><p>Sales period: {summary.label} · Earn-back months: {payoff.months ?? 'Invalid'}{inputNumber(price) > 0 && ` · Average price per item: ${dollars(inputNumber(price))}`}</p>
      <dl className="report-inputs">{groups.flatMap(group => group.fields).filter(field => inputNumber(values[field.key]) > 0).map(field => <div key={field.key} className="flex justify-between gap-3"><dt>{field.label}</dt><dd className="shrink-0 font-medium tabular-nums">{field.unit === '%' ? `${inputNumber(values[field.key], true)}%` : field.unit === '$' ? dollars(inputNumber(values[field.key])) : inputNumber(values[field.key]).toLocaleString('en-US')}</dd></div>)}</dl>
      <p className="mt-2">Sales tax: {values['taxEnabled'] === 'yes' ? 'On' : 'Off'}{values['taxEnabled'] === 'yes' && ` · Sales include tax? ${values['taxIncluded'] === 'no' ? 'No' : 'Yes'}`}{inputNumber(values['taxRate']) > 0 && ` · Tax rate: ${inputNumber(values['taxRate'], true)}%`}{inputNumber(values['taxShare']) > 0 && ` · Taxable share: ${inputNumber(values['taxShare'], true)}%`}</p>{values['taxEnabled'] === 'yes' && <p>Tax rules vary. Check your state's revenue department.</p>}
      <p className="report-footnote mt-2">One machine. All cost inputs monthly, except startup. Estimates only. Use the sales tax option if your sales include tax.</p>
    </section>
  </article>;
}
