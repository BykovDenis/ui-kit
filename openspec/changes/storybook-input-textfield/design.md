# Design
## Context
Both packages have LightTheme and DarkTheme stories. TextField composes Input and Label and forwards change and removal to its consumer. The existing stories also demonstrate story-specific state transformations, including a digits-only parent handler. The legacy Cypress tests usually inspect only the input element.
## Goals / Non-Goals
Keep each component independently explorable and runnable in the Cypress UI. Production component redesign, publishing and retirement of the demo belong outside this group.
## Decisions
- Extend the existing CSF files with named interactive stories. Give each field independent state, a stable identifier and a visible result showing callback name, value and type. Store actual callback arguments before any parent conversion. Independent state avoids the coupling between fields on the old demo page.
- Map Input cases 1–4 to plain and numeric editing and grouping, 5–11 to replacement rules and trimming, and 12–14 to clearable digit-filtered text. Reproduce the last fixture's text type and bounds. Numeric clamping has a different contract.
- Map TextField cases 1–2 to numeric editing, 3–6 to replacement rules, 7 to clearing and 8 to label focus. Add a grouped value above 999 because the existing three-digit example cannot detect broken separators. Assert the parent callback separately from the formatted DOM value.
- Use one Cypress file per component under core/cypress/storybook. Visit the stories directly through iframe.html as in the Select pilot. Query the field and clear control within their example. Use retryable assertions for the final callback and display.
- Jenkins already builds Storybook, waits for index.json and runs the unfiltered Storybook spec pattern. The same runner discovers both additions. Retain the package-publication guard on the migration branch.
- Use one interactive story per component. Check the parent payload independently from the DOM, including external resets, true numeric bounds, grouped re-editing, immediate and delayed edits, and clearing during a pending callback. Exercise disabled, readOnly and isNotClearable independently.
## Risks / Trade-offs
- The browser can display formatted text after the parent received a raw value. Check each observation at the corresponding editing or blur step.
- Removing requirements can leave an empty legacy capability after sync. Verify the successor includes every prior guarantee and retire the empty master file during synchronization. Keep archived change history intact.
- Datepicker uses the shared Input. Its read-only text stays focusable, while opening the calendar and changing the date through auxiliary buttons require an editable field.
## Migration Plan
Land both components together on the existing migration branch. Validate the full Storybook suite including Select before archiving. The original demo suites remain available for comparison and rollback throughout the migration.
