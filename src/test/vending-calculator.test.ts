import { describe, expect, it } from 'vitest';
import { calculate, calculatePayoff, payoffMonths, payoffComparison, dollars, example, inputNumber, missingCostSections, resultMessages } from '@/lib/vending-calculator';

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

describe('revised result rules', () => {
  it('startup zero requests startup costs even when profit is negative', () => expect(resultMessages(calculate({ sales: 100, fuel: 200 }), []).payback).toBe('Add startup costs to see payback.'));
  it('startup zero requests startup costs when profitable', () => expect(resultMessages(calculate({ sales: 100 }), []).payback).toBe('Add startup costs to see payback.'));
  it.each([0, -100])('nonpositive profit %s with startup does not pay back', profit => expect(resultMessages(calculate({ sales: 100, fuel: 100 - profit, machine: 200 }), []).payback).toBe('Does not pay back.'));
  it('positive profit with startup shows calculated payback', () => expect(resultMessages(calculate(example), []).payback).toBe('5.5 months'));
  it('zero fixed costs requests monthly costs', () => expect(resultMessages(calculate({ sales: 100, product: 40 }), []).breakEven).toBe('Add monthly costs to see break-even.'));
  it('variable rate 100% takes precedence over zero monthly costs', () => expect(resultMessages(calculate({ sales: 100, product: 100 }), []).breakEven).toBe('Cannot break even.'));
  it('variable rate above 100% cannot break even', () => expect(resultMessages(calculate({ sales: 100, product: 100, spoilage: 5, fuel: 10 }), []).breakEven).toBe('Cannot break even.'));
  it('example still displays break-even $111.11', () => expect(resultMessages(calculate(example), []).breakEven).toBe('$111.11'));
  it('all blank cost sections are missing', () => expect(missingCostSections({ sales: 100, fuel: '' })).toEqual(['product', 'fees', 'operating', 'startup']));
  it.each(['product', 'fees', 'operating', 'startup'] as const)('explicit zero counts as entered in %s', section => {
    const keys = { product: 'product', fees: 'readerFee', operating: 'fuel', startup: 'machine' };
    expect(missingCostSections({ [keys[section]]: '0' })).not.toContain(section);
  });
  it('example has no missing cost sections', () => expect(missingCostSections(example)).toEqual([]));
  it('warning lists missing sections below profit', () => expect(resultMessages(calculate({ sales: 100 }), ['product', 'operating']).warning).toBe('No product and operating costs entered. Profit may look higher than it really is.'));
  it('complete cost sections have no warning', () => expect(resultMessages(calculate(example), []).warning).toBeNull());
});


describe('VendyCalc payoff rules', () => {
  const result = calculate(example);
  it.each([[12, '$518.52', '7.6'], [9, '$654.32', '9.6'], [24, '$314.81', '4.6']] as const)('%s months matches requested target', (months, target, items) => {
    const payoff = calculatePayoff(result, months, 2.25, true);
    expect(dollars(payoff.target ?? NaN)).toBe(target);
    expect(payoff.itemsPerDay?.toFixed(1)).toBe(items);
  });
  it('example profit remains $400.00', () => expect(dollars(result.profit)).toBe('$400.00'));
  it('example is $481.48 above 12-month target', () => expect(payoffComparison(calculatePayoff(result, 12, 2.25, true).difference ?? NaN)).toBe("You're $481.48 above target"));
  it('sales below target are short', () => expect(payoffComparison(-12.5)).toBe("You're $12.50 short of target"));
  it('target does not require monthly sales', () => {
    const payoff = calculatePayoff(calculate({ ...example, sales: '' }), 12, 2.25, false);
    expect(dollars(payoff.target ?? NaN)).toBe('$518.52');
    expect(payoff.difference).toBeNull();
  });
  it('entered zero sales shows short of target', () => expect(calculatePayoff(calculate({ ...example, sales: 0 }), 12, 2.25, true).difference).toBeLessThan(0));
  it.each(['', '0', '121', '1.5', '-1', 'abc', 'Infinity'])('rejects invalid months %s', value => {
    expect(payoffMonths(value)).toBeNull();
    expect(calculatePayoff(result, value, 2.25, true)).toMatchObject({ target: null, itemsPerDay: null, difference: null, message: 'Enter a whole number from 1 to 120' });
  });
  it.each([1, 120, '9'])('accepts whole months %s', value => expect(payoffMonths(value)).toBe(Number(value)));
  it('zero startup asks for startup costs', () => expect(calculatePayoff(calculate({ sales: 1000 }), 12, '', true)).toMatchObject({ target: null, message: 'Add startup costs to see your payoff target.' }));
  it.each([0, 5])('variable rate at or above 100 percent cannot pay off', spoilage => expect(calculatePayoff(calculate({ product: 100, spoilage, machine: 100 }), 12, 2, false)).toMatchObject({ target: null, message: 'Cannot pay off at these rates.' }));
  it.each(['', 0])('blank or zero item price hides items per day', price => expect(calculatePayoff(result, 12, price, true).itemsPerDay).toBeNull());
});
