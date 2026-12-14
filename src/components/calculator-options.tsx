import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Fields } from '@/components/calculator-fields';
import { dollars, inputNumber } from '@/lib/vending-calculator';

export function CalculatorOptions({ values, ready, onChange }: { values: Fields; ready: boolean; onChange: (key: string, value: string, percent?: boolean) => void }) {
  const weekly = values['salesPeriod'] === 'weekly';
  const taxEnabled = values['taxEnabled'] === 'yes';
  return <div className="mb-4 space-y-4 rounded-xl border bg-card p-5">
    <div role="group" aria-label="Sales period" className="flex gap-2">{['monthly', 'weekly'].map(period => <Button key={period} disabled={!ready} variant={(weekly ? 'weekly' : 'monthly') === period ? 'default' : 'outline'} aria-pressed={(weekly ? 'weekly' : 'monthly') === period} onClick={() => onChange('salesPeriod', period)}>{period === 'weekly' ? 'Weekly' : 'Monthly'}</Button>)}</div>
    {weekly && <p className="text-sm text-muted-foreground">Monthly equivalent: {dollars(inputNumber(values['sales']) * 52 / 12)} (weekly × 52 ÷ 12). All costs below are monthly.</p>}
    <label className="flex cursor-pointer items-center gap-3 text-base font-medium"><input type="checkbox" role="switch" aria-label="Sales tax option" checked={taxEnabled} disabled={!ready} onChange={e => onChange('taxEnabled', e.target.checked ? 'yes' : 'no')} className="size-5 accent-primary" />Sales tax (optional)</label>
    {taxEnabled && <div className="space-y-4 border-t pt-4">
      <div><p className="mb-2 text-base font-medium">Sales include tax?</p><div role="group" aria-label="Sales include tax?" className="flex gap-2">{['yes', 'no'].map(value => <Button key={value} aria-pressed={(values['taxIncluded'] ?? 'yes') === value} variant={(values['taxIncluded'] ?? 'yes') === value ? 'default' : 'outline'} onClick={() => onChange('taxIncluded', value)}>{value === 'yes' ? 'Yes' : 'No'}</Button>)}</div></div>
      <div className="grid gap-4 sm:grid-cols-2">{[{ key: 'taxRate', label: 'Tax rate (%)' }, { key: 'taxShare', label: 'Taxable share of sales (%)' }].map(field => <div key={field.key}><label htmlFor={field.key} className="mb-2 block text-base font-medium">{field.label}</label><Input id={field.key} type="number" inputMode="decimal" min="0" max="100" step="any" placeholder="0" value={values[field.key] ?? ''} onChange={e => onChange(field.key, e.target.value, true)} className="h-12 text-base md:text-base" /></div>)}</div>
      {values['taxIncluded'] === 'no' && <p className="text-sm text-muted-foreground">No sales tax is subtracted from sales that exclude tax.</p>}
      <p className="text-sm leading-6 text-muted-foreground">Tax rules vary. Check your state's revenue department.</p>
    </div>}
  </div>;
}