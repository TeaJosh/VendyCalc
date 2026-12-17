import { dollars, improvementGains, longEarnBackWarning, months, periodSummary, reserveTools, targetMarginSales, type CalculatorResult, type CalculatorInput } from '@/lib/vending-calculator';

export function CalculatorInsights({ result, values }: { result: CalculatorResult; values: CalculatorInput }) {
  const reserve = reserveTools(result, values);
  const margin = targetMarginSales(result, values);
  const improvements = improvementGains(result, values);
  const weekly = values['salesPeriod'] === 'weekly';
  const warning = longEarnBackWarning(result.remainingStartup === 0 ? 0 : result.payback);
  const adjustedWarning = reserve.funding ? longEarnBackWarning(reserve.adjustedPayback) : null;
  return <div className="space-y-4">
    {warning && <p className="rounded-lg border p-4 text-base leading-7">{warning}</p>}
    <section className="border-t pt-4"><h4 className="text-base font-semibold">Cash to have before you start</h4><dl className="mt-4 space-y-4"><InsightRow label="Startup plus reserve goal" value={dollars(reserve.cashToHave)} /><InsightRow label="First month including running costs" value={dollars(result.firstMonthCash)} /></dl><p className="mt-4 text-sm leading-6 text-muted-foreground">Reserve cash is separate from expenses and does not change profit or sales targets.</p><p className="mt-4 text-sm leading-6 text-muted-foreground">First-month cash excludes product cost and spoilage.</p></section>
    {reserve.active && <section className="rounded-lg border p-4"><h4 className="text-base font-semibold">Emergency reserve</h4><p className="mt-4 text-base">{reserve.fundingMonths !== null ? `Time to reserve goal: ${reserve.status}` : reserve.status}</p>
      {reserve.funding && <><dl className="mt-4 space-y-4"><InsightRow label="Monthly profit after set-aside" value={dollars(reserve.availableProfit)} /><InsightRow label="Earn-back time after set-aside" value={result.startup === 0 ? 'Add startup costs to see earn-back time.' : result.remainingStartup === 0 ? 'Startup cost earned back' : reserve.adjustedPayback === null ? 'Does not earn back startup cost.' : months(reserve.adjustedPayback)} /></dl>
      {reserve.warning && <p className="mt-4 text-base text-destructive">{reserve.warning}</p>}{adjustedWarning && <p className="mt-4 text-base">After set-aside: {adjustedWarning}</p>}</>}
    </section>}
    {reserve.budgetBalance !== null && <section className="rounded-lg border p-4"><h4 className="text-base font-semibold">Budget check</h4><p className={`mt-4 text-lg font-semibold ${reserve.budgetBalance < 0 ? 'text-destructive' : ''}`}>{reserve.budgetBalance < 0 ? 'Budget short' : 'Budget left'}: {dollars(Math.abs(reserve.budgetBalance))}</p><p className="mt-4 text-sm leading-6 text-muted-foreground">Earning back startup costs is not the same as earning back your whole budget.</p></section>}
    <section className="rounded-lg border p-4"><h4 className="text-base font-semibold">Sales needed for target margin</h4><p className="mt-4 text-base leading-7">{margin.message === 'Target margin not reachable at these rates.' ? 'Not reachable with these costs.' : margin.message ?? `${dollars(margin.target ?? 0)} a month`}</p></section>
    {result.sales > 0 && improvements.length > 0 && <section className="rounded-lg border p-4"><h4 className="text-base font-semibold">Ways to improve</h4><ul className="mt-4 space-y-4 text-base leading-7">{improvements.map(item => <li key={item.label}>{item.label}: gain <strong className="tabular-nums">{dollars(periodSummary({ ...result, profit: item.gain }, weekly).profit)}</strong> {weekly ? 'a week' : 'a month'}.</li>)}</ul></section>}
  </div>;
}
function InsightRow({ label, value }: { label: string; value: string }) { return <div className="flex justify-between gap-4"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="text-right text-base font-semibold tabular-nums">{value}</dd></div>; }

export function BeforeYouBuy() {
  return <details className="mt-4 rounded-xl border bg-card p-5"><summary className="cursor-pointer text-base font-semibold">Before you buy</summary><ul className="mt-4 space-y-4 text-base leading-7">
    {['Location secured first', 'Enough likely sales', 'Travel time worth it', 'Machine tested vending', 'Refrigeration checked', 'Parts available', 'Age and service history known', 'Accepts cashless payment', 'Card signal tested at the spot'].map(item => <li key={item}><label className="flex cursor-pointer items-start gap-3"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-primary" /><span>{item}</span></label></li>)}
  </ul></details>;
}
