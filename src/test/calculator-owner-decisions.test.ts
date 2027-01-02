import { describe, expect, it } from 'vitest';
import { calculate, calculatePayoff, dollars, example, formatEntry, improvementGains, inputNumber, longEarnBackWarning, normalizeEntry, periodSummary, reserveTools, targetMarginSales, wholeItems } from '@/lib/vending-calculator';

const supplied = { sales: 800, product: 40, fuel: 180, machine: 2500, readerPurchase: 350, inventory: 400, delivery: 450, permits: 400, reserveGoal: 900, reserveSaved: 900, budget: 5000 };
describe('supplied reserve and budget example', () => {
  const result = calculate(supplied);
  it.each([['profit', 300], ['margin', .375], ['startup', 4100]] as const)('%s matches supplied figure', (key, value) => expect(result[key]).toBeCloseTo(value));
  it('earn-back rounds to 13.7 months', () => expect(result.payback?.toFixed(1)).toBe('13.7'));
  it('cash needed is $5,000 and budget left is zero', () => expect(reserveTools(result, supplied)).toMatchObject({ cashToHave: 5000, budgetBalance: 0, status: 'Reserve goal reached', funding: false }));
});
describe('reserve rules preserve original financial results', () => {
  const result = calculate(example);
  it('reserve and budget never change base calculations or targets', () => {
    const withReserve = calculate({ ...example, reserveGoal: 900, reserveAddition: 500, budget: 5000 });
    expect(withReserve).toEqual(result);
    expect(calculatePayoff(withReserve, 12, 2, true)).toEqual(calculatePayoff(result, 12, 2, true));
  });
  it('blank reserve and budget stay inactive', () => expect(reserveTools(result, {})).toMatchObject({ active: false, funding: false, status: null, budgetBalance: null, availableProfit: 400 }));
  it('remaining balance and funding months round up', () => expect(reserveTools(result, { reserveGoal: 900, reserveSaved: 100, reserveAddition: 300 })).toMatchObject({ remaining: 800, fundingMonths: 3, availableProfit: 100, adjustedPayback: 22 }));
  it.each([900, 1000])('reached goal %s stops deductions', reserveSaved => expect(reserveTools(result, { reserveGoal: 900, reserveSaved, reserveAddition: 500 })).toMatchObject({ remaining: 0, status: 'Reserve goal reached', availableProfit: 400, warning: null }));
  it('blank addition gives funding guidance, not infinite months', () => expect(reserveTools(result, { reserveGoal: 900 })).toMatchObject({ fundingMonths: null, status: 'Add a monthly amount to see when you will reach your reserve goal.' }));
  it('set-aside exceeding profit warns and prevents earn-back division', () => expect(reserveTools(result, { reserveGoal: 900, reserveAddition: 500 })).toMatchObject({ availableProfit: -100, adjustedPayback: null, warning: 'Profit does not cover this reserve.' }));
  it('set-aside equal to profit cannot earn back and does not say exceeds', () => expect(reserveTools(result, { reserveGoal: 900, reserveAddition: 400 })).toMatchObject({ availableProfit: 0, adjustedPayback: null, warning: null }));
  it('fully recovered startup remains recovered after savings', () => expect(reserveTools(calculate({ ...example, earnedBack: 2200 }), { reserveGoal: 900, reserveAddition: 500 }).adjustedPayback).toBe(0));
  it('negative profit cannot earn back after savings', () => expect(reserveTools(calculate({ sales: 100, fuel: 200, machine: 100 }), { reserveGoal: 100, reserveAddition: 10 }).adjustedPayback).toBeNull());
  it.each([[6000, 1000], [4000, -1000], [0, -5000]])('budget %s gives balance %s', (budget, expected) => expect(reserveTools(calculate(supplied), { ...supplied, budget }).budgetBalance).toBe(expected));
});
describe('period summary and decision rules', () => {
  it('weekly converts sales, costs and profit, not base yearly profit or margin', () => {
    const result = calculate(example);
    const summary = periodSummary(result, true);
    expect(summary.label).toBe('Weekly');
    expect(summary.sales).toBeCloseTo(1000 * 12 / 52);
    expect(summary.costs).toBeCloseTo(600 * 12 / 52);
    expect(summary.profit).toBeCloseTo(400 * 12 / 52);
    expect(result.yearly).toBe(4800); expect(result.margin).toBe(.4);
    expect(periodSummary(result, false).profit).toBe(400);
  });
  it('weekly entered sales roundtrip correctly', () => expect(periodSummary(calculate({ sales: 300, salesPeriod: 'weekly' }), true).sales).toBe(300));
  it('margin target follows supplied formula', () => expect(targetMarginSales(calculate(supplied), { targetMargin: 30 }).target).toBeCloseTo(600));
  it('blank target requests a margin', () => expect(targetMarginSales(calculate(supplied), {}).target).toBeNull());
  it.each([60, 70, 100])('unreachable target %s does not divide', targetMargin => expect(targetMarginSales(calculate(supplied), { targetMargin }).message).toBe('Target margin not reachable at these rates.'));
  it('zero fixed costs explain the achievable margin', () => expect(targetMarginSales(calculate({ product: 40 }), { targetMargin: 30 })).toEqual({ target: null, message: 'With no fixed monthly costs, positive sales have a 60% margin. Sales volume does not change it.' }));
  it.each([null, 0, 36])('does not warn at %s months', value => expect(longEarnBackWarning(value)).toBeNull());
  it('warns strictly above 36 months', () => expect(longEarnBackWarning(36.01)).toBe('Earning back your startup cost takes more than 36 months.'));
  it('product saving includes spoilage', () => {
    const gains = improvementGains(calculate({ sales: 1000, product: 40, spoilage: 10, commission: 10 }), { product: 40, spoilage: 10, commission: 10 });
    expect(gains[0]?.gain).toBeCloseTo(55);
    expect(gains[1]?.gain).toBeCloseTo(50);
  });
  it('rates below five never suggest a five-point cut', () => expect(improvementGains(calculate(example), { product: 4.9, commission: 0 })).toEqual([]));
  it('exactly five is eligible', () => expect(improvementGains(calculate({ sales: 1000 }), { product: 5, commission: 5 })).toHaveLength(2));
});
describe('numeric entry and whole-item display', () => {
  it('commas normalize without changing money', () => { expect(normalizeEntry('4,100.50')).toBe('4100.50'); expect(inputNumber('4,100.50')).toBe(4100.5); expect(formatEntry('4100.50')).toBe('4,100.50'); });
  it('blank and incomplete decimal remain editable', () => { expect(normalizeEntry('')).toBe(''); expect(normalizeEntry('2.')).toBe('2.'); expect(formatEntry('2.')).toBe('2.'); });
  it('negative and percentage limits still apply', () => { expect(normalizeEntry('-5')).toBe('0'); expect(normalizeEntry('120', true)).toBe('100'); });
  it('non-numbers are rejected', () => expect(normalizeEntry('bad')).toBe(''));
  it('strips currency, percent, spaces and commas from pasted values', () => {
    expect(normalizeEntry('$1,200')).toBe('1200');
    expect(formatEntry(normalizeEntry('$1,200'))).toBe('1,200');
    expect(normalizeEntry('  $1,200.50  ')).toBe('1200.50');
    expect(normalizeEntry('12.5%', true)).toBe('12.5');
  });
  it('ignores letters and extra decimal points without clearing valid digits', () => {
    expect(normalizeEntry('12a.5')).toBe('12.5');
    expect(normalizeEntry('12.5.7')).toBe('12.57');
    expect(normalizeEntry('12.5.')).toBe('12.5');
  });
  it('never leaves a lone minus sign', () => {
    expect(normalizeEntry('-')).toBe('');
    expect(normalizeEntry(' - ')).toBe('');
  });
  it('required item counts round up', () => { expect(wholeItems(7.01)).toBe('8'); expect(wholeItems(7)).toBe('7'); expect(wholeItems(578.947)).toBe('579'); });
  it('money remains rounded to cents', () => expect(dollars(300)).toBe('$300.00'));
});

// Financial regression checks for the December 17 presentation-only polish.
describe('polish example retains all financial results', () => {
  const input = { ...example, reserveGoal: 900, reserveSaved: 300, reserveAddition: 50 };
  const result = calculate(input);
  it('reserve takes 12 months to fund', () => expect(reserveTools(result, input).fundingMonths).toBe(12));
  it('available monthly profit is $350', () => expect(reserveTools(result, input).availableProfit).toBe(350));
  it('adjusted earn-back displays 6.3 months', () => expect(reserveTools(result, input).adjustedPayback?.toFixed(1)).toBe('6.3'));
  it('price two gives 8.5 daily items and 260 whole monthly items', () => {
    const payoff = calculatePayoff(result, 12, 2, true);
    expect(payoff.itemsPerDay?.toFixed(1)).toBe('8.5');
    expect(wholeItems(payoff.itemsPerMonth ?? 0)).toBe('260');
  });
  it('30 percent margin needs $333.33 sales', () => expect(dollars(targetMarginSales(result, { targetMargin: 30 }).target ?? 0)).toBe('$333.33'));
  it('45 percent margin cannot be reached', () => expect(targetMarginSales(result, { targetMargin: 45 }).target).toBeNull());
});
