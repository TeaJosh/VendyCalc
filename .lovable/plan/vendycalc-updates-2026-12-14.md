# VendyCalc updates

## 1. Simplify the layout and wording
- Replace the large title with “Is this machine making money?” and reduce the space above the calculator.
- Order results: machine name, profit, earn-back target, details, expenses.
- Remove the results panel’s separate scrolling; keep one column on phones.
- Use “earn back your startup cost” throughout, with “1 month” for one and “months” otherwise.
- Below the target, explain what remains from each item after sales-linked expenses, the required item count when a price is entered, and the 30.4-day average month.

## 2. Add owner tools
- Add Weekly/Monthly sales, defaulting to Monthly, and clearly show the monthly equivalent of weekly sales.
- Add the flat monthly location fee and “Already earned back ($)”. Use the remaining startup balance for targets and earn-back estimates; show “Startup cost earned back” when nothing remains.
- Add monthly restock visits and hours spent, showing profit per visit/hour when their values are positive.
- Show the highest affordable commission with optional target profit; blank target means zero, and negative capacity shows “Target not reachable”. Hide the percentage until sales are positive.
- Add 75%, 100%, and 125% sales scenarios showing profit and earn-back months with fixed costs unchanged.
- Keep new numeric inputs blank and preserve existing results when new options are blank or off. Keep the existing example and Clear all behavior, resetting new options as well.

## 3. Add optional sales tax
- Keep the tax switch off by default. When enabled, ask “Sales include tax?” (Yes by default), tax rate, and taxable share; leave both percentages blank.
- For included tax, deduct the supplied tax formula, show tax in expenses, and include its rate in costs that rise with sales. For sales excluding tax, deduct nothing.
- Apply the tax consistently to profit, targets, commission capacity, and sales scenarios.
- Add “Tax rules vary. Check your state's revenue department.” Replace the old sales-tax instruction wherever it appears with “Use the sales tax option if your sales include tax.”

## 4. Make the report compact
- Disable “Print / save results” until sales are above zero.
- Put machine name and results before inputs; include the new tools and tax settings, including inputs from collapsed sections.
- Remove buttons and empty boxes from the report and aim for one readable page, allowing another page when needed rather than clipping content.

## 5. Verify before completion
- Add tests for every new calculation and message rule, including weekly conversion, partial/full startup recovery, flat fees, hours/visits, commission capacity, scenarios, and tax off/included/excluded.
- Verify both supplied examples: tax-off profit $266.00 and target $1,157.89; tax-included profit $227.40 and target $1,264.96, plus all supplied commission, visit, expense, and scenario figures.
- Retain the existing financial regression checks with blank/off new options.
- Check desktop and phone layout, result ordering, Clear all, example loading, singular month wording, Print eligibility, and report pagination.

## Technical details
- Keep all financial calculations and input normalization in the existing pure calculator module, with shared screen/report results.
- Weekly sales normalize to monthly sales × 52 / 12 before calculations.
- Remaining startup = max(startup − already earned back, 0). Target = (fixed monthly costs + remaining startup / months) / (1 − variable rate).
- Included sales-tax rate contribution = taxable share × tax rate / (1 + tax rate); percentages convert to fractions first.
- Maximum commission excludes the currently entered commission from its cost deductions. Do not divide by zero.
- Scenarios scale sales-linked expenses with sales, keep fixed expenses constant, and use remaining startup for earn-back months. Nonpositive profit cannot earn back a positive balance.
- Preserve the original first-month cash formula, adding the flat fee to fixed monthly costs; startup remains the full original investment.
- Keep one-machine scope, session-only inputs, no accounts, saved records, or connected services.

No app changes until you approve the plan.
