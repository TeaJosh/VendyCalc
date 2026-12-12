import { groups, type Fields } from '@/components/calculator-fields';
import { CalculatorResults } from '@/components/calculator-results';
import { dollars, inputNumber, type CalculatorResult } from '@/lib/vending-calculator';

/** A separate data-driven report includes fields hidden by collapsed accordions. */
export function CalculatorPrintReport({ values, result, name, isExample, missing }: { values: Fields; result: CalculatorResult; name: string; isExample: boolean; missing: string[] }) {
  return <article className="calculator-print-report hidden print:block" aria-label="Printable calculator report">
    <h1 className="text-2xl font-semibold">Vending Machine Profit Calculator</h1>
    {name && <p className="mt-2 break-words text-lg font-medium">Machine name or location: {name}</p>}
    <p className="mt-2 text-sm">One machine. All costs monthly, except startup costs.</p>
    <h2 className="mt-6 text-xl font-semibold">Inputs</h2>
    <div className="print-inputs mt-3 grid grid-cols-2 gap-5">{groups.map(group => <section key={group.id} className="break-inside-avoid rounded-lg border p-3"><h3 className="mb-2 font-semibold">{group.title}</h3><dl className="space-y-1">{group.fields.map(field => <div key={field.key} className="flex justify-between gap-3 text-sm"><dt>{field.label}</dt><dd className="shrink-0 font-medium tabular-nums">{field.unit === '%' ? `${inputNumber(values[field.key], true)}%` : dollars(inputNumber(values[field.key]))}</dd></div>)}</dl></section>)}</div>
    <section className="print-results mt-6"><h2 className="text-xl font-semibold">Results</h2><CalculatorResults result={result} name="" isExample={isExample} missing={missing} /></section>
    <p className="mt-6 text-sm">Estimates only. Excludes income taxes. Enter sales without sales tax.</p>
  </article>;
}
