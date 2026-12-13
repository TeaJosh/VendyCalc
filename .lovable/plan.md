# VendyCalc updates

## 1. Apply your branding
- Rename the project and browser tab to **VendyCalc**.
- Extract the horizontal logo and simplified lower-right icon from your supplied image, without redrawing them. Use the horizontal logo in the header and printed report, and the simplified icon for the browser tab.
- Match the logo’s dark charcoal and deep green while keeping the current layout and readable text.
- Add the subtitle: “See what one vending machine makes and what it takes to pay it off.”

## 2. Add the payoff target
- Place “How fast do you want to pay it off?” at the top of results, including when monthly sales are blank.
- Add easy-to-tap 6, 12, 18, and 24-month buttons, with 12 selected initially, and an always-visible “Or enter your own number of months” field.
- Accept custom whole numbers from 1 to 120. Typing deselects the buttons; choosing a button clears the custom field. Invalid custom values hide the target and show “Enter a whole number from 1 to 120”.
- Display “To pay it off in [X] months, sell $[amount] a month.”
- Show “Add startup costs to see your payoff target.” when startup is zero, or “Cannot pay off at these rates.” when the variable rate is at least 100%. Do not show a numeric target in either case.
- Add optional “Average price per item ($)”. A positive price shows items per day to one decimal; a blank or zero price shows no item count.
- When monthly sales are entered, show how far they are above or short of the target.

## 3. Clarify results and printing
- Add a collapsed “How is this calculated?” section with plain-language explanations.
- Replace the two existing variable-rate displays with one labeled “Costs that rise with sales”. Rename “Break-even sales” to “Sales to cover monthly costs”.
- Preserve existing inputs, financial formulas, warnings, and the startup-zero payback message; never show “0 months” for zero startup.
- Make “Clear all” clear price and custom months and reset the selection to 12 months. Make “Try an example” also set price to $2.25.
- Include the logo, selected payoff months, payoff target or its explanatory message, and any item count and sales comparison in “Print / save results”. Keep all existing report inputs and results.

## 4. Verify
- Test the new calculation, custom-month validation, empty-sales behavior, zero startup, and rates at or above 100%, alongside the existing financial tests.
- Confirm the example: profit **$400.00**; 12 months **$518.52**, **7.6 items/day**, **$481.48 above target**; custom 9 months **$654.32**, **9.6 items/day**; 24 months **$314.81**.
- Check button and custom-field interaction, clear/example behavior, desktop scrolling, phone readability, and printed output.

## Technical details
- Keep payoff calculations and validation alongside the pure financial formulas in `src/lib/vending-calculator.ts`, with automated tests in the existing test suite.
- Keep inputs in temporary React state; no accounts, stored records, or connected services.
- Share payoff results between the screen and the existing data-driven print report so they cannot disagree.

No app changes or project rename until you approve the plan.
