import { describe, expect, it } from 'vitest';
import { calculate, calculatePayoff, payoffMonths, payoffComparison, dollars, example, inputNumber, missingCostSections, resultMessages, salesScenarios, months, commissionMessage, canPrintResults } from '@/lib/vending-calculator';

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
  it('startup zero requests startup costs even when profit is negative', () => expect(resultMessages(calculate({ sales: 100, fuel: 200 }), []).payback).toBe('Add startup costs to see earn-back time.'));
  it('startup zero requests startup costs when profitable', () => expect(resultMessages(calculate({ sales: 100 }), []).payback).toBe('Add startup costs to see earn-back time.'));
  it.each([0, -100])('nonpositive profit %s with startup does not pay back', profit => expect(resultMessages(calculate({ sales: 100, fuel: 100 - profit, machine: 200 }), []).payback).toBe('Does not earn back startup cost.'));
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
  it('zero startup asks for startup costs', () => expect(calculatePayoff(calculate({ sales: 1000 }), 12, '', true)).toMatchObject({ target: null, message: 'Add startup costs to see your earn-back target.' }));
  it.each([0, 5])('variable rate at or above 100 percent cannot pay off', spoilage => expect(calculatePayoff(calculate({ product: 100, spoilage, machine: 100 }), 12, 2, false)).toMatchObject({ target: null, message: 'Cannot earn back your startup cost at these rates.' }));
  it.each(['', 0])('blank or zero item price hides items per day', price => expect(calculatePayoff(result, 12, price, true).itemsPerDay).toBeNull());
});


describe('owner tools and optional sales tax', () => {
  const ownerExample = { sales: 1200, product: 40, spoilage: 10, commission: 15, cashless: 60, processing: 5, readerFee: 10, fuel: 30, labor: 50, electricity: 15, repairs: 25, insurance: 20, financing: 40, machine: 3000, visits: 4 };
  const taxExample = { ...ownerExample, taxEnabled: 'yes', taxIncluded: 'yes', taxRate: 6.875, taxShare: 50 };
  it('tax-off owner example matches all supplied results', () => {
    const result = calculate(ownerExample);
    expect(dollars(result.profit)).toBe('$266.00');
    expect(dollars(calculatePayoff(result, 12, 2, true).target ?? NaN)).toBe('$1,157.89');
    expect((result.maxCommission! * 100).toFixed(1)).toBe('37.2');
    expect(dollars(result.profitPerVisit ?? NaN)).toBe('$66.50');
    expect(salesScenarios(result).map(item => dollars(item.profit))).toEqual(['$152.00', '$266.00', '$380.00']);
  });
  it('included-tax owner example matches all supplied results', () => {
    const result = calculate(taxExample);
    expect(dollars(result.tax)).toBe('$38.60');
    expect(dollars(result.profit)).toBe('$227.40');
    expect(dollars(calculatePayoff(result, 12, 2, true).target ?? NaN)).toBe('$1,264.96');
    expect((result.maxCommission! * 100).toFixed(1)).toBe('34.0');
    expect(dollars(result.profitPerVisit ?? NaN)).toBe('$56.85');
    expect(result.processing).toBe(36);
    expect(result.expenses.find(item => item.label === 'Sales tax')?.amount).toBeCloseTo(38.596491228);
  });
  it('weekly sales normalize by 52 / 12', () => expect(calculate({ sales: 300, salesPeriod: 'weekly' }).sales).toBe(1300));
  it('flat location fee increases fixed costs and reduces profit', () => {
    const result = calculate({ ...ownerExample, locationFee: 25 });
    expect(result.monthlyCosts).toBe(215);
    expect(result.profit).toBe(241);
    expect(result.firstMonthCash).toBe(3431);
    expect(result.expenses.find(item => item.label === 'Flat location fee')?.amount).toBe(25);
  });
  it('new fields blank or off preserve original financial results', () => {
    const result = calculate({ ...example, locationFee: '', earnedBack: '', visits: '', hours: '', targetProfit: '', taxEnabled: 'no', taxRate: 6.875, taxShare: 50 });
    expect(result).toEqual(calculate(example));
  });
  it('included tax with blank rate or share deducts nothing', () => {
    expect(calculate({ ...taxExample, taxRate: '' }).profit).toBeCloseTo(266);
    expect(calculate({ ...taxExample, taxShare: '' }).tax).toBe(0);
  });
  it('sales excluding tax deduct nothing', () => expect(calculate({ ...taxExample, taxIncluded: 'no' }).profit).toBeCloseTo(266));
  it('first-month cash includes sales tax only when it is included in sales', () => {
    expect(calculate(ownerExample).firstMonthCash).toBe(3406);
    expect(calculate(taxExample).firstMonthCash).toBeCloseTo(3406 + 38.596491228);
    expect(calculate({ ...taxExample, taxIncluded: 'no' }).firstMonthCash).toBe(3406);
  });
  it('tax increases the variable rate for targets and scenarios', () => {
    const result = calculate(taxExample);
    expect(result.variableRate).toBeCloseTo(.62 + .5 * .06875 / 1.06875);
    expect(salesScenarios(result).map(item => dollars(item.profit))).toEqual(['$123.05', '$227.40', '$331.75']);
  });
  it('already earned back reduces targets and earn-back time but not profit', () => {
    const result = calculate({ ...ownerExample, earnedBack: 1500 });
    expect(result.remainingStartup).toBe(1500);
    expect(result.profit).toBeCloseTo(266);
    expect(result.startup).toBe(3000);
    expect(result.payback).toBeCloseTo(1500 / 266);
    expect(dollars(calculatePayoff(result, 12, 2, true).target ?? NaN)).toBe('$828.95');
    expect(salesScenarios(result)[1]?.earnBack).toBe('5.6 months');
  });
  it.each([3000, 4000])('fully recovered startup %s never becomes negative', earnedBack => {
    const result = calculate({ ...ownerExample, earnedBack });
    expect(result.remainingStartup).toBe(0);
    expect(calculatePayoff(result, 12, 2, true).message).toBe('Startup cost earned back');
    expect(resultMessages(result, []).payback).toBe('Startup cost earned back');
    expect(salesScenarios(result).every(item => item.earnBack === 'Startup cost earned back')).toBe(true);
  });
  it('fully recovered balance wins over impossible rates', () => expect(calculatePayoff(calculate({ machine: 100, earnedBack: 100, product: 100 }), 12, 2, false).message).toBe('Startup cost earned back'));
  it('profit per hour uses monthly hours without adding an expense', () => {
    const result = calculate({ ...ownerExample, hours: 10 });
    expect(dollars(result.profitPerHour ?? NaN)).toBe('$26.60');
    expect(result.profit).toBeCloseTo(266);
  });
  it.each(['', 0])('zero or blank visits/hours %s never divide by zero', value => expect(calculate({ ...ownerExample, visits: value, hours: value })).toMatchObject({ profitPerVisit: null, profitPerHour: null }));
  it('target profit reduces commission capacity without changing actual profit', () => {
    const result = calculate({ ...ownerExample, targetProfit: 120 });
    expect(result.maxCommission).toBeCloseTo(.2716666667);
    expect(result.profit).toBeCloseTo(266);
  });
  it('unreachable target gives negative commission capacity', () => expect(calculate({ ...ownerExample, targetProfit: 1000 }).maxCommission).toBeLessThan(0));
  it('commission capacity excludes the entered commission', () => expect(calculate({ ...ownerExample, commission: 50 }).maxCommission).toBeCloseTo(calculate(ownerExample).maxCommission ?? NaN));
  it('zero sales has no commission percentage', () => expect(calculate({ sales: 0, fuel: 10 }).maxCommission).toBeNull());
  it('scenarios use each profit for earn-back months', () => expect(salesScenarios(calculate(ownerExample)).map(item => item.earnBack)).toEqual(['19.7 months', '11.3 months', '7.9 months']));
  it('loss scenarios cannot earn back a positive balance', () => expect(salesScenarios(calculate({ sales: 100, fuel: 200, machine: 300 }))[0]?.earnBack).toBe('Does not earn back startup cost.'));
  it('one month is singular', () => expect(months(1)).toBe('1 month'));
  it('multiple months are plural', () => expect(months(2)).toBe('2 months'));
  it('per-item explanation uses price after variable expenses', () => {
    const payoff = calculatePayoff(calculate(ownerExample), 12, 2, true);
    expect(dollars(payoff.keptPerItem ?? NaN)).toBe('$0.76');
    expect(payoff.itemsPerMonth).toBeCloseTo(578.947368421);
    expect(payoff.itemsPerDay).toBeCloseTo(578.947368421 / 30.4);
  });
});

describe('owner result messages and print eligibility', () => {
  it('commission displays one decimal', () => expect(commissionMessage(.3395029239766082)).toBe('34.0%'));
  it('negative commission capacity gives the required message', () => expect(commissionMessage(-.1)).toBe('Target not reachable'));
  it('zero sales requests sales instead of a commission percentage', () => expect(commissionMessage(null)).toBe('Enter sales to see this.'));
  it.each(['', 0])('print is disabled for sales %s', sales => expect(canPrintResults(calculate({ sales }))).toBe(false));
  it('positive sales allow printing even when losing money', () => expect(canPrintResults(calculate({ sales: 1, fuel: 100 }))).toBe(true));
});
