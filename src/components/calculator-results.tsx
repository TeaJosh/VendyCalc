import { ArrowUpRight, CircleCheck, TrendingUp, Wallet, Info } from 'lucide-react';
import { dollars, percentage, resultMessages, type CalculatorResult } from '@/lib/vending-calculator';

export function CalculatorResults({ result, name, isExample, missing = [] }: { result: CalculatorResult; name: string; isExample: boolean; missing?: string[] }) {
  if (result.sales === 0) return <>
    <div className="mt-6 flex min-h-[340px] flex-col items-center justify-center rounded-lg border border-dashed bg-background/60 px-5 text-center"><div className="mb-6 flex size-16 items-center justify-center rounded-2xl border bg-card shadow-sm"><TrendingUp size={30} strokeWidth={1.4} className="text-primary" /></div><h3 className="text-lg font-semibold tracking-tight">Every machine has a story.</h3><p className="mt-2 max-w-[240px] text-sm leading-6 text-muted-foreground">Enter your monthly sales to see results.</p><span className="mt-6 flex items-center gap-1 text-sm font-medium text-primary">Let's see what yours earns <ArrowUpRight size={14} /></span></div>
    <div className="mt-5 flex items-center justify-center gap-2 text-sm text-muted-foreground"><CircleCheck size={14} className="text-primary" /> Your numbers stay in this browser session.</div>
  </>;
  const loss = result.profit < 0;
  const messages = resultMessages(result, missing);
  return <div className="mt-5" data-testid="full-results">
    {(name || isExample) && <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span className="min-w-0 break-words text-sm font-medium">{name}</span>{isExample && <span className="rounded-full bg-secondary px-2.5 py-1 text-sm font-medium text-primary">Example numbers</span>}</div>}
    <div className={`relative overflow-hidden rounded-xl border p-6 ${loss ? 'border-destructive/15 bg-destructive/5' : 'border-primary/10 bg-secondary'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-medium text-muted-foreground">Monthly profit</h3><TrendingUp size={18} className={loss ? 'text-destructive' : 'text-primary'} /></div>
      <p data-testid="monthly-profit" className={`mt-3 text-[43px] leading-tight font-semibold tracking-[-0.05em] tabular-nums ${loss ? 'text-destructive' : 'text-primary'}`}>{dollars(result.profit)}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-primary/10 pt-3"><span className={`text-sm font-semibold ${loss ? 'text-destructive' : 'text-primary'}`}>{percentage(result.margin)} margin</span><span className="text-sm text-muted-foreground">of your monthly sales</span></div>
    </div>
    {messages.warning && <p className="mt-3 rounded-lg border bg-background p-4 text-sm leading-6 text-foreground">{messages.warning}</p>}
    <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-5 border-b pb-5">
      <Metric title="Monthly sales" value={dollars(result.sales)} />
      <Metric title="Total monthly costs" value={dollars(result.costs)} />
      <Metric title="Monthly dollar costs" value={dollars(result.monthlyCosts)} />
      <Metric title="Variable cost rate" value={percentage(result.variableRate)} />
      <Metric title="Yearly profit" value={dollars(result.yearly)} loss={loss} />
      <Metric title="Break-even sales" value={messages.breakEven} />
    </dl>
    <section className="py-5"><h3 className="flex items-center gap-2 text-sm font-semibold"><Wallet size={15} className="text-primary" /> Startup & payback</h3><dl className="mt-4 space-y-3"><Row title="Startup total" value={dollars(result.startup)} /><Row title="Payback period" value={messages.payback} /><Row title="First-month cash" value={dollars(result.firstMonthCash)} /></dl><p className="mt-3 flex gap-1.5 text-sm leading-5 text-muted-foreground"><Info size={12} className="mt-0.5 shrink-0" /> First-month cash excludes product cost and spoilage.</p></section>
    <section className="border-t pt-5"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">Where your money goes</h3><span className="text-sm text-muted-foreground">Monthly expenses</span></div>
      {result.expenses.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Add costs to see your expense breakdown.</p> : <ul className="mt-4 space-y-3.5" aria-label="Expense breakdown">{result.expenses.map((expense, index) => <li key={expense.label}><div className="mb-1.5 flex items-center justify-between gap-3 text-sm"><span className="text-muted-foreground">{expense.label}</span><span className="font-medium tabular-nums">{dollars(expense.amount)}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${index === 0 ? 'bg-primary' : 'bg-primary/45'}`} style={{ width: `${expense.amount / (result.expenses[0]?.amount || 1) * 100}%` }} /></div></li>)}</ul>}
      <dl className="mt-5 border-t pt-3"><Row title="Variable cost rate" value={percentage(result.variableRate)} /></dl>
    </section>
  </div>;
}
function Metric({ title, value, loss = false }: { title: string; value: string; loss?: boolean }) { return <div><dt className="text-sm text-muted-foreground">{title}</dt><dd className={`mt-1.5 text-xl font-semibold tracking-tight tabular-nums ${loss ? 'text-destructive' : ''}`}>{value}</dd></div>; }
function Row({ title, value }: { title: string; value: string }) { return <div className="flex items-start justify-between gap-3 text-sm"><dt className="text-muted-foreground">{title}</dt><dd className="text-right font-semibold tabular-nums">{value}</dd></div>; }
