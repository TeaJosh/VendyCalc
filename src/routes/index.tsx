import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Info, RotateCcw, Sparkles, TrendingUp, SlidersHorizontal, ShieldCheck, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CalculatorFields, type Fields } from '@/components/calculator-fields';
import { CalculatorPrintReport } from '@/components/calculator-print-report';
import { BeforeYouBuy } from '@/components/calculator-insights';
import { CalculatorOptions } from '@/components/calculator-options';
import { CalculatorPayoff } from '@/components/calculator-payoff';
import { CalculatorResults } from '@/components/calculator-results';
import { calculate, calculatePayoff, canPrintResults, example, normalizeEntry, missingCostSections } from '@/lib/vending-calculator';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'VendyCalc: Vending Machine Profit Calculator' },
    { name: 'description', content: "Free vending machine profit calculator. Enter one machine's sales and costs to see profit, margin and how fast you can earn back your startup cost." },
    { property: 'og:title', content: 'VendyCalc: Vending Machine Profit Calculator' },
    { property: 'og:description', content: "Free vending machine profit calculator. Enter one machine's sales and costs to see profit, margin and how fast you can earn back your startup cost." },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: 'https://id-preview--27d0b209-fc4a-4115-b865-6c7db88e43c0.lovable.app/vendycalc-preview.png' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: 'VendyCalc logo on a white background' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:image', content: 'https://id-preview--27d0b209-fc4a-4115-b865-6c7db88e43c0.lovable.app/vendycalc-preview.png' },
    { name: 'twitter:image:alt', content: 'VendyCalc logo on a white background' },
  ] }),
  component: Index,
});

function Index() {
  const [values, setValues] = useState<Fields>({});
  const [name, setName] = useState('');
  const [isExample, setIsExample] = useState(false);
  const [selectedMonths, setSelectedMonths] = useState<number | null>(12);
  const [customMonths, setCustomMonths] = useState('');
  const [price, setPrice] = useState('');
  const [undo, setUndo] = useState<{ values: Fields; name: string; isExample: boolean; selectedMonths: number | null; customMonths: string; price: string } | null>(null);
  const result = calculate(values);
  const missing = missingCostSections(values);
  const payoff = calculatePayoff(result, selectedMonths ?? customMonths, price, (values['sales'] ?? '').trim() !== '');
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  function change(key: string, value: string, percent: boolean) {
    setIsExample(false);
    setValues(prev => ({ ...prev, [key]: value === '' ? '' : normalizeEntry(value, percent) }));
  }
  return <>
  <div className="min-h-screen print:hidden">
    <header className="border-b bg-card"><div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-5 sm:px-8"><img src="/vendycalc-logo.png" alt="VendyCalc" width={1320} height={269} fetchPriority="high" className="h-auto w-[205px] sm:w-[240px]" /><span className="hidden items-center gap-1.5 text-sm text-muted-foreground sm:flex"><ShieldCheck size={14} /> Free to use. No sign-up.</span></div></header>
    <main className="mx-auto max-w-[1120px] px-5 pt-6 pb-12 sm:px-8 sm:pt-8">
      <section className="mb-6">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-[0.18em] text-primary"><span className="size-1.5 rounded-full bg-primary" /> KNOW YOUR NUMBERS</div>
        <h1 className="max-w-[730px] text-[36px] leading-[1.15] font-semibold tracking-[-0.045em] sm:text-[49px]">Is this machine making money?</h1>
        <p className="mt-4 max-w-[640px] text-xl leading-8 text-foreground">See what one vending machine makes and what it takes to earn back your startup cost.</p>
        <p className="mt-3 max-w-[575px] text-base leading-7 text-muted-foreground">Check one machine at a time. Have more than one? Run each separately to see which ones earn and which ones don't.</p>
      </section>
      <div className="grid items-start gap-7 lg:grid-cols-[1.1fr_1fr]">
        <section aria-labelledby="inputs-title">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 id="inputs-title" className="flex items-center gap-2 text-base font-semibold"><SlidersHorizontal size={17} className="text-primary" /> Your numbers</h2><div className="flex items-center gap-1"><Button variant="ghost" size="sm" disabled={!ready} onClick={() => {setUndo({ values, name, isExample, selectedMonths, customMonths, price });setValues({});setName('');setIsExample(false);setPrice('');setCustomMonths('');setSelectedMonths(12);}} className="h-9 text-sm text-muted-foreground"><RotateCcw size={13} />Clear all</Button>{undo && <Button variant="ghost" size="sm" onClick={() => { setValues(undo.values); setName(undo.name); setIsExample(undo.isExample); setSelectedMonths(undo.selectedMonths); setCustomMonths(undo.customMonths); setPrice(undo.price); setUndo(null); }}>Undo</Button>}<Button variant="outline" size="sm" disabled={!ready} onClick={() => {setValues(Object.fromEntries(Object.entries(example).map(([key,value]) => [key,String(value)])));setIsExample(true);setPrice('2.25');setCustomMonths('');setSelectedMonths(12);}} className="h-9 border-primary/20 bg-secondary text-sm text-primary"><Sparkles size={13} />Try an example</Button></div></div>
          <div className="mb-4 flex gap-2.5 rounded-lg border border-primary/10 bg-secondary/60 px-4 py-3"><Info size={15} className="mt-0.5 shrink-0 text-primary" /><p className="text-sm leading-5 text-muted-foreground">For shared costs, enter only this machine's share.</p></div>
          <CalculatorOptions values={values} ready={ready} onChange={(key, value, percent) => { if (percent !== undefined) change(key, value, percent); else { setIsExample(false); setValues(prev => ({ ...prev, [key]: value })); } }} />
          <CalculatorFields values={values} onChange={change} />
          <BeforeYouBuy />
          <p className="mt-4 text-center text-sm text-muted-foreground">All costs are monthly, except startup costs. Blank fields count as 0.</p>
        </section>
        <aside className="min-w-0" aria-labelledby="results-title">
          <div className="mb-4 flex min-h-8 flex-wrap items-center justify-between gap-2"><h2 id="results-title" className="flex items-center gap-2 text-base font-semibold"><TrendingUp size={18} className="text-primary" /> Your results</h2><span className="flex items-center gap-1.5 text-sm text-muted-foreground"><span className="size-1.5 rounded-full bg-primary" /> Updates as you type</span></div>

          <div className="rounded-xl border bg-card p-5 shadow-xs sm:p-6"><label htmlFor="machine-name" className="mb-2 block text-sm font-medium">Machine name or location <span className="ml-1 font-normal text-muted-foreground">(optional)</span></label><Input id="machine-name" placeholder="e.g. Office lobby" value={name} onChange={e => setName(e.target.value)} className="h-12 text-base md:text-base rounded-lg bg-background/60 shadow-none" />
            <CalculatorResults values={values} result={result} name={name} isExample={isExample} missing={missing}>
            <CalculatorPayoff payoff={payoff} selected={selectedMonths} custom={customMonths} price={price} ready={ready} onSelect={months => { setSelectedMonths(months); setCustomMonths(''); }} onCustom={value => { setCustomMonths(value); setSelectedMonths(null); }} onPrice={setPrice} />
            </CalculatorResults>
          </div>
          <Button variant="outline" disabled={!ready || !canPrintResults(result)} onClick={() => window.print()} className="mt-4 h-11 w-full text-base"><Printer size={17} />Print / save results</Button>
          <p className="mt-2 text-sm leading-5 text-muted-foreground">Choose “Save as PDF” in your browser’s print dialog.</p>
          <details className="mt-5 rounded-xl border bg-card p-4"><summary className="cursor-pointer text-base font-semibold">How is this calculated?</summary><div className="mt-4 space-y-3 text-base leading-7 text-muted-foreground"><p>Monthly profit is sales minus product costs, spoilage, location commission, card processing, included sales tax when enabled, and fixed monthly costs. Startup costs are separate.</p><p>Costs that rise with sales combine your product and spoilage rates, location commission, card processing on the cashless share of sales, and included sales tax when enabled.</p><p>Your earn-back target covers fixed monthly costs plus an equal share of the remaining startup cost each month. Already earned back reduces that remaining balance, never below zero. We divide that total by the share of each sale left after costs that rise with sales.</p><p>Sales to cover monthly costs use the same calculation without startup costs. Earn-back time uses your entered monthly profit to estimate how long the remaining startup cost takes to recover.</p><p>Reserve savings are separate from expenses; until the goal is reached, we subtract your monthly set-aside only when showing available profit and its earn-back time.</p><p>The budget check compares your starting budget with startup costs plus the reserve goal, not with how much startup cost you have earned back.</p><p>First-month cash includes sales tax when the tax option is on.</p><p>Items a day divide the target by the average item price and 30.4 days. These are estimates, not guarantees.</p></div></details>
          <div className="mt-4 flex gap-2.5 px-1"><Info size={14} className="mt-0.5 shrink-0 text-muted-foreground" /><p className="text-sm leading-5 text-muted-foreground">Estimates only. Excludes income taxes. Use the sales tax option if your sales include tax.</p></div>
        </aside>
      </div>
      <footer className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t pt-6 text-sm text-muted-foreground"><span>One machine. Clear numbers. Better decisions.</span><span>Made for the people keeping things stocked.</span><span>Your entries aren't saved. Estimates only.</span></footer>
    </main>
  </div>
  <CalculatorPrintReport payoff={payoff} price={price} values={values} result={result} name={name} isExample={isExample} missing={missing} />
  </>;
}
