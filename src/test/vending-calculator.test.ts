import { describe, expect, it } from 'vitest';
import { calculate, dollars, example, inputNumber } from '@/lib/vending-calculator';

describe('single-machine calculations', () => {
  const result = calculate(example);
  it.each([
    ['costs', 600], ['profit', 400], ['margin', 0.4], ['yearly', 4800], ['startup', 2200], ['payback', 5.5], ['firstMonthCash', 2380],
  ] as const)('example %s matches the brief', (key, expected) => expect(result[key]).toBeCloseTo(expected, 8));
  it('example break-even is $111.11', () => expect(dollars(result.breakEven ?? NaN)).toBe('$111.11'));
  it('blank fields count as zero', () => expect(calculate({ sales: '', fuel: '' })).toMatchObject({ sales: 0, costs: 0, margin: 0, payback: null, expenses: [] }));
  it('without costs profit equals sales', () => expect(calculate({ sales: 1000 })).toMatchObject({ costs: 0, profit: 1000, margin: 1 }));
  it('rejects negative amounts', () => expect(inputNumber(-20)).toBe(0));
  it('clamps percentages to 100', () => expect(inputNumber(120, true)).toBe(100));
  it('clamps negative percentages to zero', () => expect(inputNumber(-5, true)).toBe(0));
  it('invalid numbers count as zero', () => expect(inputNumber('not a number')).toBe(0));
  it('percent clamps are applied by formulas', () => expect(calculate({ sales: 1000, product: 120 }).product).toBe(1000));
  it.each([100, 101])('cannot break even at variable rate %s%%', commission => expect(calculate({ sales: 1000, product: 100, commission: commission - 100 }).breakEven).toBeNull());
  it('zero profit does not pay back', () => expect(calculate({ sales: 100, fuel: 100, machine: 200 }).payback).toBeNull());
  it('loss does not pay back and remains negative', () => expect(calculate({ sales: 100, fuel: 200, machine: 200 })).toMatchObject({ profit: -100, yearly: -1200, payback: null }));
  it('formats losses with a minus sign and two decimals', () => expect(dollars(-100)).toBe('-$100.00'));
  it('first-month cash excludes products and spoilage', () => expect(calculate({ ...example, product: 90, spoilage: 100 }).firstMonthCash).toBe(2380));
  it('startup includes every one-time input and excludes monthly profit', () => expect(calculate({ sales: 1000, machine: 1, delivery: 2, installation: 3, readerPurchase: 4, inventory: 5, permits: 6 })).toMatchObject({ startup: 21, profit: 1000 }));
  it('monthly dollar costs include all seven monthly inputs', () => expect(calculate({ readerFee: 1, fuel: 2, labor: 3, electricity: 4, repairs: 5, insurance: 6, financing: 7 }).monthlyCosts).toBe(28));
  it('expenses are descending and zero entries are hidden', () => expect(result.expenses.map(e => e.amount)).toEqual([400, 100, 30, 20, 20, 20, 10]));
  it('spoilage applies to product cost, not sales', () => expect(result.spoilage).toBe(20));
  it('processing applies to cashless sales only', () => expect(result.processing).toBe(30));
});
