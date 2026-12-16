# VendyCalc updates

## 1. Simplify the results and inputs
- Remove the large green Monthly profit card and sticky phone profit bar.
- Order results: machine name, earn-back target, Summary, Details. Put the missing-cost warning inside Summary.
- Summary shows profit, sales, and costs for the selected Monthly/Weekly period, plus margin and yearly profit. Keep monthly cost inputs and earn-back targets clearly labeled.
- Open only Sales, Product costs, and Fees initially. Keep other sections available, with one light-green highlight and at least 16px between cards and messages.
- Rename “Monthly dollar costs” to “Fixed monthly costs”; use consistent money/percentage rounding and round required item counts up to whole items.
- Add comma-formatted amounts, phone-friendly number entry, larger tap targets for tooltips, and Undo after Clear all that restores the previous calculator session, including name and target settings.

## 2. Add optional reserve and budget tools
- Add blank “Reserve goal ($)”, “Already set aside ($)”, and “Add per month ($)” fields, with “Cash for repairs, early restocking or surprise parts.”
- Show “Cash to have before you start” as startup total plus reserve goal. Show rounded-up months to fund the remaining reserve, or “Reserve goal reached”; explain when no monthly addition is entered.
- While the reserve is not reached, show monthly profit after the set-aside and earn-back time using that available profit. Show “Profit does not cover this reserve.” when the monthly addition exceeds profit; handle zero available profit without dividing by zero.
- Keep the reserve separate from expenses and startup costs: it must not change ordinary profit, margin, or sales targets.
- Add blank “My starting budget ($)” and show cash left or short after startup plus reserve goal. Include “Earning back startup costs is not the same as earning back your whole budget.”

## 3. Add decision guidance
- Add a blank optional “Target margin (%)” field and “Sales needed for target margin”, explaining unreachable margins and the zero-fixed-cost case.
- Warn when a calculated earn-back time exceeds 36 months, including the reserve-adjusted estimate when shown.
- Add “Ways to improve”: profit gained by reducing product cost or commission by 5 percentage points, only when the respective entered rate is at least 5%. Account for the existing spoilage rule when calculating product-cost savings.
- Add the collapsed “Before you buy” checklist: secure the location first; enough likely sales; worthwhile travel time; vending tested; refrigeration checked; available parts; known age and service history; cashless acceptance; card signal tested at the spot.
- Add “Profit is before income taxes and your pay unless you enter labor.” and, under Labor, “Include driving and restocking time.”
- Use “The most you can pay the location and still reach your target profit.” for commission guidance.

## 4. Update printing and verify
- Keep results first, include the new tools, and print only nonzero numeric inputs, with necessary period and option settings. Preserve entered inputs even when their sections are collapsed.
- Keep the report within two readable pages, without clipping or a disclaimer-only page. Remove “Enter sales without sales tax” if present.
- Preserve existing formulas and financial regression results; update only display expectations affected by the new whole-item rule.
- Add tests for period summaries, reserve funding/reached/blank/insufficient-profit cases, budget left/short, target-margin boundaries, the 36-month warning, and eligible 5-point improvements.
- Verify your supplied example: profit $300.00, margin 37.5%, startup $4,100, earn-back 13.7 months, cash to have $5,000, reserve goal reached, budget left $0.
- Check desktop and phone use, blank defaults, initial collapsed sections, tooltips, Clear all/Undo, existing example loading, and reports with minimal and fully populated inputs.

## Technical details
- Keep existing financial formulas and new decision calculations in the pure calculator module, shared by screen and print. Keep all session state temporary; add no accounts, storage, saved records, or industry benchmarks.
- Weekly summary figures = monthly figures × 12 / 52; margin and yearly profit remain unchanged.
- Remaining reserve = max(goal − already set aside, 0); funding months = ceil(remaining reserve / monthly addition) when both are positive.
- Reserve-adjusted monthly profit = monthly profit − monthly addition while funding; adjusted earn-back uses remaining startup divided by this profit only when positive. Fully funded reserves stop the adjustment.
- Budget balance = entered budget − (startup total + reserve goal); blank budget hides the budget comparison.
- Target-margin sales = fixed monthly costs / (1 − rising-cost rate − target margin). Reject a nonpositive denominator; with zero fixed costs explain the achievable margin rather than suggesting zero sales guarantees a margin.
- Improvement gains use the current normalized monthly sales and existing cost rules; show the selected-period equivalent with clear labeling.

No app changes until you approve the plan.
