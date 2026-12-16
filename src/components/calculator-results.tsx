import type { ReactNode } from 'react';
import { CalculatorInsights } from '@/components/calculator-insights';
import { commissionMessage, dollars, percentage, periodSummary, resultMessages, salesScenarios, type CalculatorInput, type CalculatorResult } from '@/lib/vending-calculator';

export function CalculatorResults({ result, values, name, isExample, missing = [], children }: { result: CalculatorResult; values: CalculatorInput; name: string; isExample: boolean; missing?: string[]; children?: ReactNode }) {
  const loss = result.profit < 0;
  const messages = resultMessages(result, missing);
  const summary = periodSummary(result, values['salesPeriod'] === 'weekly');
  return <div className="mt-4 space-y-4" data-testid="full-results">
    {(name || isExample) && <div className="flex flex-wrap items-center justify-between gap-4"><span className="min-w-0 break-words text-base font-medium">{name}</span>{isExample && <span className="rounded-full bg-secondary px-3 py-2 text-sm font-medium text-primary">Example numbers</span>}</div>}
    {children}
    <section aria-labelledby="summary-title" className="rounded-xl border p-5">
      <h3 id="summary-title" className="text-xl font-semibold">Summary</h3>
      {result.sales === 0 ? <p className="mt-4 text-base leading-7 text-muted-foreground">Enter your {summary.label.toLowerCase()} sales to see results.</p> : <dl className="mt-4 grid grid-cols-2 gap-4">
        <Metric title={`${summary.label} profit`} value={dollars(summary.profit)} loss={loss} testId="summary-profit" />
        <Metric title="Profit margin" value={percentage(result.margin)} loss={loss} />
        <Metric title={`${summary.label} sales`} value={dollars(summary.sales)} />
        <Metric title={`${summary.label} costs`} value={dollars(summary.costs)} />
        <Metric title="Yearly profit" value={dollars(result.yearly)} loss={loss} />
      </dl>}
      {result.sales > 0 && messages.warning && <p className="mt-4 rounded-lg border bg-background p-4 text-base leading-7">{messages.warning}</p>}
      <p className="mt-4 text-sm leading-6 text-muted-foreground">Profit is before income taxes and your pay unless you enter labor.</p>
    </section>
    <section aria-labelledby="details-title" className="space-y-4 rounded-xl border p-5">
      <h3 id="details-title" className="text-xl font-semibold">Details</h3>
      <dl className="grid grid-cols-2 gap-4"><Metric title="Fixed monthly costs" value={dollars(result.monthlyCosts)} /><Metric title="Costs that rise with sales" value={percentage(result.variableRate)} /><Metric title="Sales to cover monthly costs" value={messages.breakEven} /></dl>
      <section className="border-t pt-4"><h4 className="text-base font-semibold">Startup &amp; earn-back</h4><dl className="mt-4 space-y-4"><Row title="Startup total" value={dollars(result.startup)} /><Row title="Earn-back time" value={messages.payback} /><Row title="Remaining startup cost" value={dollars(result.remainingStartup)} /><Row title="First-month cash" value={dollars(result.firstMonthCash)} /></dl><p className="mt-4 text-sm leading-6 text-muted-foreground">First-month cash excludes product cost and spoilage.</p></section>
      <CalculatorInsights result={result} values={values} />
      <section className="border-t pt-4"><h4 className="text-base font-semibold">Owner insights</h4><dl className="mt-4 space-y-4"><Row title="Highest commission you can afford" value={commissionMessage(result.maxCommission)} />{result.profitPerVisit !== null && <Row title="Profit per restock visit" value={dollars(result.profitPerVisit)} />}{result.profitPerHour !== null && <Row title="Profit per hour" value={dollars(result.profitPerHour)} />}</dl><p className="mt-4 text-sm leading-6 text-muted-foreground">The most you can pay the location and still reach your target profit.</p></section>
      {result.sales > 0 && <section className="border-t pt-4"><h4 className="text-base font-semibold">What if sales change?</h4><p className="mt-4 text-sm text-muted-foreground">Monthly scenarios; fixed costs stay the same.</p><table className="mt-4 w-full text-left text-sm"><thead><tr className="border-b"><th className="py-2 font-medium">Sales</th><th className="py-2 font-medium">Profit</th><th className="py-2 font-medium">Earn-back time</th></tr></thead><tbody>{salesScenarios(result).map(scenario => <tr key={scenario.factor} className="border-b"><td className="py-3 pr-2 tabular-nums">{scenario.factor * 100}%<span className="block text-muted-foreground">{dollars(scenario.sales)}</span></td><td className={`py-3 pr-2 font-semibold tabular-nums ${scenario.profit < 0 ? 'text-destructive' : ''}`}>{dollars(scenario.profit)}</td><td className="py-3">{scenario.earnBack}</td></tr>)}</tbody></table></section>}
      <section className="border-t pt-4"><h4 className="text-base font-semibold">Where your money goes</h4><p className="mt-4 text-sm text-muted-foreground">Monthly expenses</p>{result.expenses.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Add costs to see your expense breakdown.</p> : <ul className="mt-4 space-y-4" aria-label="Expense breakdown">{result.expenses.map(expense => <li key={expense.label}><div className="mb-2 flex justify-between gap-4 text-sm"><span>{expense.label}</span><span className="font-medium tabular-nums">{dollars(expense.amount)}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${expense.amount / (result.expenses[0]?.amount || 1) * 100}%` }} /></div></li>)}</ul>}</section>
    </section>
  </div>;
}
function Metric({ title, value, loss = false, testId }: { title: string; value: string; loss?: boolean; testId?: string }) { return <div><dt className="text-sm text-muted-foreground">{title}</dt><dd data-testid={testId} className={`mt-2 text-xl font-semibold tabular-nums ${loss ? 'text-destructive' : ''}`}>{value}</dd></div>; }
function Row({ title, value }: { title: string; value: string }) { return <div className="flex items-start justify-between gap-4 text-sm"><dt className="text-muted-foreground">{title}</dt><dd className="text-right font-semibold tabular-nums">{value}</dd></div>; }
