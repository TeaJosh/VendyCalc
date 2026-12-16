<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Calculator architecture
- Keep financial formulas and input normalization in `src/lib/vending-calculator.ts`, separate from UI, to make every calculation independently testable.
- Keep the single-page experience at `src/routes/index.tsx`; field groups and result presentation belong in `src/components` to keep the route focused on session state.
- Use only ephemeral React state for calculator inputs; the product intentionally has no persistence or connected services.

- Keep print output in a data-driven `src/components/calculator-print-report.tsx` with print-only styling, so collapsed sections never omit inputs from the report.
- Keep financial result-message priorities and missing-section rules beside the formulas, so screen and print results use the same tested rules.

- Keep payoff target math and month validation in the pure calculator module; share its result through the screen and print summary in `src/components/calculator-payoff.tsx` to prevent inconsistent targets.

- Normalize weekly sales and optional included tax in the pure calculator module; use its remaining-startup balance and scenarios everywhere to keep screen and report consistent.
- Keep sales-period and tax controls in `src/components/calculator-options.tsx`; they edit only session state and must not change finances when blank or off.

- Keep reserve, budget, margin-target, improvement, and period-summary rules in the pure calculator module so screen and print share the same financial decisions without modifying base profit or startup totals.
- Keep numeric editing in CalculatorNumberInput with canonical unformatted session values, so commas and mobile keypads never change calculation values.
- Keep Clear all recovery as an in-memory session snapshot, so Undo restores inputs and target settings without persistence.
