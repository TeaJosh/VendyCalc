# Calculator updates

## 1. Refine the layout
- Keep the existing single-machine calculator, unbranded design, blank defaults, collapsible inputs, and frontend-only scope.
- Increase text size and contrast throughout, including input labels, result labels, help text, and footnotes.
- Change the shared-cost note to “For shared costs, enter only this machine's share.”
- Keep desktop results visible while scrolling, with a scrollable results area if needed to fit shorter screens. Preserve the mobile sticky profit bar and full results below inputs.

## 2. Update calculations and messages
- Keep the financial formulas unchanged and separate from the UI.
- Show “Add startup costs to see payback.” when startup is zero; otherwise show “Does not pay back.” for nonpositive profit, or the calculated payback months.
- Show “Cannot break even.” when the variable rate is at least 100%; otherwise, when monthly dollar costs are zero, show “Add monthly costs to see break-even.”
- Replace the current no-cost notice with a warning below profit listing cost sections whose fields are all blank: “No [sections] costs entered. Profit may look higher than it really is.” Explicitly entered zero counts as an entered value.
- Keep the zero-sales message, two-decimal dollar formatting, red losses, and expense bars sorted largest first with zero expenses hidden. Include the monthly dollar-cost subtotal among the results.

## 3. Add printing and saving
- Add “Print / save results” with a paper-friendly report containing the machine name, every input, all results, expense breakdown, warnings, and disclaimer.
- Include inputs even when their sections are collapsed; show blank numeric inputs as zero in the report.
- Open the browser print dialog so visitors can print or choose “Save as PDF”; no stored records or additional service is needed.

## 4. Verify
- Update tests for the revised message priorities and empty-section warnings.
- Verify the unchanged example: costs $600.00, profit $400.00, margin 40%, yearly $4,800.00, break-even $111.11, startup $2,200.00, payback 5.5 months, first-month cash $2,380.00.
- Check larger text and scrolling on desktop and mobile, clear-all and example behavior, and the printed report with collapsed inputs.

No app changes until you approve the plan. After approval, update the layout, then the calculation messages and printing, then verification.
