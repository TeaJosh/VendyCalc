import { groups, type Fields } from '@/components/calculator-fields';
import { commissionMessage, dollars, inputNumber, percentage, resultMessages, salesScenarios, periodSummary, reserveTools, targetMarginSales, longEarnBackWarning, improvementGains, months, wholeItems, payoffComparison, type CalculatorResult, type PayoffResult } from '@/lib/vending-calculator';

/** Results-first, labeled report retains nonzero inputs from collapsed sections. */
export function CalculatorPrintReport({ values, result, name, isExample, missing, payoff, price }: { values: Fields; result: CalculatorResult; name: string; isExample: boolean; missing: string[]; payoff: PayoffResult; price: string }) {
  const messages = resultMessages(result, missing);
  const summary = periodSummary(result, values['salesPeriod'] === 'weekly');
  const reserve = reserveTools(result, values);
  const margin = targetMarginSales(result, values);
  const warning = longEarnBackWarning(result.remainingStartup === 0 ? 0 : result.payback);
  const metrics = [
    [`${summary.label} sales`, dollars(summary.sales)], [`${summary.label} costs`, dollars(summary.costs)], ['Profit margin', percentage(result.margin)], ['Yearly profit', dollars(result.yearly)],
    ['Fixed monthly costs', dollars(result.monthlyCosts)], ['Costs that rise with sales', percentage(result.variableRate)], ['Sales to cover monthly costs', messages.breakEven],
    ['Startup plus reserve goal', dollars(reserve.cashToHave)], ['First month including running costs', dollars(result.firstMonthCash)], ['Highest commission you can afford', commissionMessage(result.maxCommission)],
    ...(result.profitPerVisit === null ? [] : [['Profit per restock visit', dollars(result.profitPerVisit)]]), ...(result.profitPerHour === null ? [] : [['Profit per hour', dollars(result.profitPerHour)]]),
    ...(reserve.budgetBalance === null ? [] : [[reserve.budgetBalance < 0 ? 'Budget short' : 'Budget left', dollars(Math.abs(reserve.budgetBalance))]]),
    ...(values['targetMargin']?.trim() ? [['Target margin', `${inputNumber(values['targetMargin'], true)}%`], ['Sales needed for target margin', margin.message === 'Target margin not reachable at these rates.' ? 'Not reachable with these costs.' : margin.message ?? `${dollars(margin.target ?? 0)} a month`]] : []),
  ];
  const earnBack = [
    ['Startup total', dollars(result.startup)], ['Earn-back time', messages.payback],
    ...(inputNumber(values['earnedBack']) > 0 ? [['Remaining startup cost', dollars(result.remainingStartup)]] : []),
    ['Earn-back target months', payoff.months === null ? 'Invalid: enter a whole number from 1 to 120' : String(payoff.months)],
    ['Monthly sales needed for earn-back target', payoff.message ?? `${dollars(payoff.target ?? 0)} a month`],
    ...(payoff.itemsPerDay === null ? [] : [['Items a day', payoff.itemsPerDay.toFixed(1)], ['Items a month', wholeItems(payoff.itemsPerMonth ?? 0)], ['Kept per item before fixed costs', dollars(payoff.keptPerItem ?? 0)]]),
    ...(payoff.difference === null ? [] : [['Sales compared with earn-back target', payoffComparison(payoff.difference)]]),
    ...(reserve.active ? [['Emergency reserve', reserve.fundingMonths !== null ? `Time to goal: ${reserve.status}` : reserve.status ?? '']] : []),
    ...(reserve.funding ? [['Monthly profit after set-aside', dollars(reserve.availableProfit)], ['Earn-back time after set-aside', result.startup === 0 ? 'Add startup costs.' : result.remainingStartup === 0 ? 'Startup cost earned back' : reserve.adjustedPayback === null ? 'Does not earn back startup cost.' : months(reserve.adjustedPayback)]] : []),
  ];
  return <article className="calculator-print-report hidden print:block" aria-label="Printable calculator report">
    <header className="report-header"><img src="/vendycalc-logo.png" alt="VendyCalc" width={1320} height={269} /><h1>Calculator report</h1></header>
    {name && <p className="report-name">Machine name or location: {name}</p>}{isExample && <p>Example numbers</p>}
    <section className="report-section"><h2>Summary</h2><p className="report-profit">{summary.label} profit: {dollars(summary.profit)}</p><ReportValues rows={metrics} />
      {messages.warning && <p>{messages.warning}</p>}<p>Profit is before income taxes and your pay unless you enter labor.</p><p>First-month cash excludes product cost and spoilage; it includes sales tax when the tax option is on.</p>
      {reserve.active && <p>Reserve cash is separate from expenses and does not change profit or sales targets.</p>}
      {reserve.budgetBalance !== null && <p>Earning back startup costs is not the same as earning back your whole budget.</p>}
      <p>The most you can pay the location and still reach your target profit.</p>
      {result.expenses.length > 0 && <><h3>Monthly expenses</h3><ReportValues rows={result.expenses.map(item => [item.label, dollars(item.amount)])} /></>}
    </section>
    <section className="report-section"><h2>Earn it back</h2><ReportValues rows={earnBack} />{payoff.itemsPerDay !== null && <p>Items a day use an average month of 30.4 days.</p>}
      {warning && <p>{warning}</p>}{reserve.warning && <p>{reserve.warning}</p>}{reserve.funding && longEarnBackWarning(reserve.adjustedPayback) && <p>After set-aside: {longEarnBackWarning(reserve.adjustedPayback)}</p>}
    </section>
    <section className="report-section"><h2>Ways to improve</h2><ReportValues rows={improvementGains(result, values).map(item => [item.label, `${dollars(periodSummary({ ...result, profit: item.gain }, values['salesPeriod'] === 'weekly').profit)} more ${summary.label.toLowerCase()} profit`])} />
      <h3>What if sales change? Monthly scenarios</h3><div className="report-scenarios">{salesScenarios(result).map(item => <div key={item.factor}><h4>{item.factor * 100}% of current sales</h4><dl><div><dt>Monthly sales</dt><dd>{dollars(item.sales)}</dd></div><div><dt>Monthly profit</dt><dd>{dollars(item.profit)}</dd></div><div><dt>Earn-back time</dt><dd>{item.earnBack}</dd></div></dl></div>)}</div>
    </section>
    <section className="report-section"><h2>Inputs</h2><ReportValues rows={[
      ['Sales period', summary.label], ['Earn-back months', payoff.months === null ? 'Invalid' : String(payoff.months)],
      ...(inputNumber(price) > 0 ? [['Average price per item', dollars(inputNumber(price))]] : []),
      ...groups.flatMap(group => group.fields).filter(field => inputNumber(values[field.key]) > 0).map(field => [field.label, field.unit === '%' ? `${inputNumber(values[field.key], true)}%` : field.unit === '$' ? dollars(inputNumber(values[field.key])) : inputNumber(values[field.key]).toLocaleString('en-US')]),
      ['Sales tax', values['taxEnabled'] === 'yes' ? 'On' : 'Off'],
      ...(values['taxEnabled'] === 'yes' ? [['Sales include tax?', values['taxIncluded'] === 'no' ? 'No' : 'Yes']] : []),
      ...(inputNumber(values['taxRate']) > 0 ? [['Tax rate', `${inputNumber(values['taxRate'], true)}%`]] : []),
      ...(inputNumber(values['taxShare']) > 0 ? [['Taxable share', `${inputNumber(values['taxShare'], true)}%`]] : []),
    ]} />{values['taxEnabled'] === 'yes' && <p>Tax rules vary. Check your state's revenue department.</p>}
      <p className="report-footnote">One machine. All cost inputs monthly, except startup. Estimates only. Use the sales tax option if your sales include tax.</p>
    </section>
  </article>;
}
function ReportValues({ rows }: { rows: string[][] }) { return <dl className="report-values">{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>; }
