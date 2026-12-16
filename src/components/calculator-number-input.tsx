import { Input } from '@/components/ui/input';
import { formatEntry, normalizeEntry } from '@/lib/vending-calculator';
import type { ComponentProps } from 'react';

/** Text inputs support comma formatting without losing a mobile decimal keypad. */
export function CalculatorNumberInput({ value, onValue, percent = false, ...props }: Omit<ComponentProps<typeof Input>, 'value' | 'onChange' | 'type'> & { value: string; onValue: (value: string) => void; percent?: boolean }) {
  return <Input {...props} type="text" inputMode="decimal" value={formatEntry(value)} onChange={event => onValue(normalizeEntry(event.target.value, percent))} />;
}
