# Vending Machine Profit Calculator

## 1. Build the layout
- Replace the current starter page with an unbranded, mobile-first calculator using React, TypeScript, Tailwind, and shadcn/ui within the existing app setup.
- Use a clean warm-neutral design with restrained teal accents, clear number displays, and red losses.
- Include the exact title, introduction, shared-cost note, and disclaimer from your brief.
- Group all specified inputs into collapsible Sales, Product costs, Fees, Operating costs, and Startup costs sections. Add $/% indicators and short tooltips usable by touch and keyboard.
- Keep every field blank with a 0 placeholder. Place the optional machine name/location above results.
- Desktop: inputs left, sticky results right. Mobile: sticky monthly-profit bar, then inputs, then full results.

## 2. Add calculations and interactions
- Calculate results immediately as inputs change, treating blanks as zero and enforcing nonnegative dollar values and 0–100 percentages.
- Show monthly costs and profit, margin, yearly profit, variable rate, break-even sales, startup total, payback months, and first-month cash.
- Include a largest-first expense breakdown with simple bars, hiding zero expenses.
- Apply the exact empty-state, no-cost, cannot-break-even, and does-not-pay-back messages. Format dollars to two decimals and losses with a minus sign in red.
- Add “Clear all” to reset every field and “Try an example” to load your supplied case, clearly marked “Example numbers”.
- Keep everything frontend-only: no accounts, stored records, multi-machine features, or connected services.

## 3. Verify
- Add automated tests for the supplied case: costs $600.00; profit $400.00; margin 40%; yearly $4,800.00; break-even $111.11; startup $2,200.00; payback 5.5 months; first-month cash $2,380.00.
- Test blanks, input limits, zero sales, no costs, losses, variable rates at or above 100%, and first-month cash excluding product cost and spoilage.
- Check the running page on desktop and mobile, including collapsible sections, tooltips, example loading, clear-all behavior, and sticky displays.

## Technical details
- Keep all formulas in one pure TypeScript file, separate from the UI, with tests beside the existing test suite.
- Use decimal rates internally, retain calculation precision, and round only for display.
- Monthly dollar costs include the reader fee and all operating inputs. Startup costs remain separate from monthly profit.
- First-month cash follows your specified formula exactly; it is not total monthly expenses plus startup costs.

Build in this order: layout, calculations, then verification. No app changes until you approve the plan.
