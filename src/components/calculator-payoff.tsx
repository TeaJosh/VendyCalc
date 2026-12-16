import { Button } from '@/components/ui/button';
import { CalculatorNumberInput } from '@/components/calculator-number-input';
import { Input } from '@/components/ui/input';
import { dollars, payoffComparison, wholeItems, type PayoffResult } from '@/lib/vending-calculator';

export function PayoffSummary({ payoff }: { payoff: PayoffResult }) {
  return <div className="mt-5" aria-live="polite">
    {payoff.message ? <p className="text-base font-medium leading-7" role={payoff.months === null ? 'alert' : undefined}>{payoff.message}</p> : <>
      <p data-testid="payoff-target" className="text-2xl font-semibold leading-snug tracking-tight">To earn back your startup cost in {payoff.months} {payoff.months === 1 ? 'month' : 'months'}, sell <span className="text-primary tabular-nums">{dollars(payoff.target ?? 0)}</span> a month.</p>
      {payoff.itemsPerDay !== null && <><p className="mt-4 text-lg font-medium text-primary">{wholeItems(payoff.itemsPerDay)} items a day</p><p className="mt-4 text-sm leading-6 text-muted-foreground">You keep {dollars(payoff.keptPerItem ?? 0)} from each item after costs that rise with sales, before fixed costs. You need about {wholeItems(payoff.itemsPerMonth ?? 0)} items a month. A month averages 30.4 days.</p></>}
      {payoff.itemsPerDay === null && <p className="mt-4 text-sm leading-6 text-muted-foreground">Enter an average price per item to see what you keep after costs that rise with sales and how many items you need. A month averages 30.4 days.</p>}
      {payoff.difference !== null && <p className={`mt-4 text-base font-medium ${payoff.difference < 0 ? 'text-destructive' : 'text-primary'}`}>{payoffComparison(payoff.difference)}</p>}
    </>}
  </div>;
}
export function CalculatorPayoff({ payoff, selected, custom, price, ready, onSelect, onCustom, onPrice }: { payoff: PayoffResult; selected: number | null; custom: string; price: string; ready: boolean; onSelect: (months: number) => void; onCustom: (value: string) => void; onPrice: (value: string) => void }) {
  return <section aria-labelledby="payoff-title" className="mt-5 mb-5 rounded-xl border border-primary/20 bg-secondary/60 p-5 sm:p-6">
    <h3 id="payoff-title" className="text-xl font-semibold leading-snug">How fast do you want to earn back your startup cost?</h3>
    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Earn-back months">{[6,12,18,24].map(months => <Button key={months} disabled={!ready} variant={selected === months ? 'default' : 'outline'} aria-pressed={selected === months} onClick={() => onSelect(months)} className="h-12 text-base">{months} months</Button>)}</div>
    <label htmlFor="custom-months" className="mt-5 mb-2 block text-base font-medium">Or enter your own number of months</label>
    <Input id="custom-months" type="text" inputMode="numeric" value={custom} placeholder="1–120" disabled={!ready} aria-invalid={payoff.months === null} aria-describedby={payoff.months === null ? 'months-error' : undefined} onChange={e => onCustom(e.target.value)} className="h-12 bg-card text-base md:text-base" />
    {payoff.months === null && <p id="months-error" className="mt-4 text-sm text-destructive">Enter a whole number from 1 to 120</p>}
    <label htmlFor="item-price" className="mt-5 mb-2 block text-base font-medium">Average price per item ($) <span className="text-sm font-normal text-muted-foreground">(optional)</span></label>
    <CalculatorNumberInput id="item-price" placeholder="0" value={price} onValue={onPrice} className="h-12 bg-card text-base md:text-base" />
    {payoff.months !== null && <PayoffSummary payoff={payoff} />}
  </section>;
}
