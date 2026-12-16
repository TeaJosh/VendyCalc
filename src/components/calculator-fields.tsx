import { Info, Wallet, Banknote, Package, CreditCard, Wrench, Flag, type LucideIcon } from 'lucide-react';
import { CalculatorNumberInput } from '@/components/calculator-number-input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export const groups = [
  { id: 'sales', title: 'Sales', subtitle: 'What comes in', icon: Banknote, fields: [
    { key: 'sales', label: 'Sales revenue', unit: '$', tip: 'Sales from this machine for the selected period. Use the sales tax option if your sales include tax.' },
  ] },
  { id: 'product', title: 'Product costs', subtitle: 'Stock & spoilage', icon: Package, fields: [
    { key: 'product', label: 'Product cost', unit: '%', tip: 'The share of sales spent buying products to sell.' },
    { key: 'spoilage', label: 'Spoilage', unit: '%', tip: 'The share of product cost lost to expired, damaged, or unsold stock.' },
  ] },
  { id: 'fees', title: 'Fees', subtitle: 'Location & cashless payments', icon: CreditCard, fields: [
    { key: 'commission', label: 'Location commission', unit: '%', tip: 'The share of total sales paid to your location owner.' },
    { key: 'cashless', label: 'Cashless share', unit: '%', tip: 'The share of sales paid by card or another cashless method.' },
    { key: 'processing', label: 'Card processing', unit: '%', tip: 'The processing rate charged on cashless sales only.' },
    { key: 'locationFee', label: 'Flat location fee per month ($)', unit: '$', tip: 'A fixed monthly payment to the location owner, in addition to any commission.' },
    { key: 'readerFee', label: 'Card reader monthly fee', unit: '$', tip: 'The fixed monthly fee for your card reader.' },
  ] },
  { id: 'operating', title: 'Operating costs', subtitle: 'Keeping it running', icon: Wrench, fields: [
    { key: 'fuel', label: 'Fuel', unit: '$', tip: 'Monthly fuel cost for servicing this machine only.' },
    { key: 'labor', label: 'Labor', unit: '$', tip: 'Monthly cost of time spent stocking and servicing this machine.' },
    { key: 'electricity', label: 'Electricity', unit: '$', tip: 'Monthly electricity cost for this machine.' },
    { key: 'repairs', label: 'Repairs', unit: '$', tip: 'Your monthly allowance for repairs and maintenance.' },
    { key: 'insurance', label: 'Insurance', unit: '$', tip: 'Only this machine’s share of monthly insurance.' },
    { key: 'financing', label: 'Machine financing', unit: '$', tip: 'Monthly loan or lease payment for this machine.' },
  ] },
  { id: 'startup', title: 'Startup costs', subtitle: 'One-time investment', icon: Flag, fields: [
    { key: 'machine', label: 'Machine or down payment', unit: '$', tip: 'The purchase price or upfront down payment, not monthly financing.' },
    { key: 'delivery', label: 'Delivery', unit: '$', tip: 'One-time cost to transport the machine to its location.' },
    { key: 'installation', label: 'Installation', unit: '$', tip: 'One-time setup and installation cost.' },
    { key: 'readerPurchase', label: 'Card reader purchase', unit: '$', tip: 'One-time cost to buy the card reader.' },
    { key: 'inventory', label: 'Initial inventory', unit: '$', tip: 'Upfront cost of the first stock of products.' },
    { key: 'permits', label: 'Permits', unit: '$', tip: 'One-time permit and licensing costs.' },
  ] },
  { id: 'owner', title: 'Owner tools', subtitle: 'Your time & startup recovery', icon: Wrench, fields: [
    { key: 'earnedBack', label: 'Already earned back ($)', unit: '$', tip: 'Startup cost already recovered. This reduces only the remaining earn-back balance.' },
    { key: 'visits', label: 'Restock visits', unit: 'count', tip: 'Number of restock visits per month. Used for profit per visit, not deducted as an expense.' },
    { key: 'hours', label: 'Hours spent', unit: 'count', tip: 'Hours spent on this machine per month. Used for profit per hour, not deducted as an expense.' },
    { key: 'targetProfit', label: 'Target monthly profit ($)', unit: '$', tip: 'Optional profit to keep when calculating the highest commission you can afford. Blank means zero.' },
  ] },
  { id: 'reserve', title: 'Emergency reserve', subtitle: 'Optional cash cushion', icon: Banknote, fields: [
    { key: 'reserveGoal', label: 'Reserve goal ($)', unit: '$', tip: 'The cash cushion you want to keep available. Separate from startup costs and expenses.' },
    { key: 'reserveSaved', label: 'Already set aside ($)', unit: '$', tip: 'Cash already available toward your reserve goal.' },
    { key: 'reserveAddition', label: 'Add per month ($)', unit: '$', tip: 'Cash to set aside each month until your reserve goal is reached.' },
  ] },
  { id: 'budget', title: 'Budget check', subtitle: 'Optional starting budget', icon: Wallet, fields: [
    { key: 'budget', label: 'My starting budget ($)', unit: '$', tip: 'Compare your available starting cash with startup costs plus your reserve goal.' },
    { key: 'targetMargin', label: 'Target margin (%)', unit: '%', tip: 'Optional profit share of sales you want to keep, before reserve savings.' },
  ] },
] satisfies { id: string; title: string; subtitle: string; icon: LucideIcon; fields: { key: string; label: string; unit: string; tip: string }[] }[];
export type FieldKey = typeof groups[number]['fields'][number]['key'];
export type Fields = Record<string, string>;

export function CalculatorFields({ values, onChange }: { values: Fields; onChange: (key: string, value: string, percent: boolean) => void }) {
  return <Accordion type="multiple" defaultValue={['sales', 'product', 'fees']} className="space-y-4">
    {groups.map((group, index) => <AccordionItem value={group.id} key={group.id} className="overflow-hidden rounded-xl border bg-card shadow-xs">
      <AccordionTrigger className="px-5 py-4 hover:no-underline focus-visible:outline-primary">
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"><group.icon size={18} strokeWidth={1.7} /></span>
          <span><span className="block text-base font-semibold">{group.title}</span><span className="mt-0.5 block text-sm font-normal text-muted-foreground">{group.subtitle}</span></span>
        </span>
        <span className="ml-auto mr-4 text-sm font-medium tracking-widest text-muted-foreground">0{index + 1}</span>
      </AccordionTrigger>
      <AccordionContent className="border-t px-5 pt-5 pb-5">
        {group.id === 'reserve' && <p className="mb-4 text-base leading-7 text-muted-foreground">Cash for repairs, early restocking or surprise parts.</p>}
        <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
          {group.fields.map(field => <div key={field.key} className={group.id === 'sales' ? 'sm:col-span-2' : ''}>
            <div className="mb-2 flex items-center gap-1.5">
              <label htmlFor={field.key} className="text-base font-medium">{field.label}</label>
              <Popover><PopoverTrigger asChild><button type="button" aria-label={`About ${field.label}`} className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-primary focus-visible:outline-primary"><Info size={17} /></button></PopoverTrigger><PopoverContent side="top" className="text-sm leading-relaxed">{field.tip}</PopoverContent></Popover>
            </div>
            <div className="relative">
              {field.unit === '$' && <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm text-muted-foreground">$</span>}
              <CalculatorNumberInput id={field.key} placeholder="0" percent={field.unit === '%'} value={values[field.key] ?? ''} onValue={value => onChange(field.key, value, field.unit === '%')} className={`h-12 text-base md:text-base rounded-lg bg-background/60 shadow-none tabular-nums ${field.unit === '$' ? 'pl-8' : 'pr-8'}`} />
              {field.unit === '%' && <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-muted-foreground">%</span>}
            </div>
            {field.key === 'labor' && <p className="mt-2 text-sm leading-6 text-muted-foreground">Include driving and restocking time.</p>}
          </div>)}
        </div>
      </AccordionContent>
    </AccordionItem>)}
  </Accordion>;
}
