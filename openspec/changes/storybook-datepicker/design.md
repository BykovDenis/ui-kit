# Design

## Context

Datepicker synchronizes input text, parsed dates and parent props in effects. Today an empty-value effect can notify on mount, and Enter, input blur and a value effect can each reach onBlur. The calendar renders through a portal. The existing three stories primarily display the field. The demo uses separate onChange-driven and onBlur-driven parents.

## Goals / Non-Goals

Keep existing masks, public prop names, themes and story URLs usable. Support forms that supply either or both callbacks. Limit clipboard interpretation to the active mask. Other components, publication and demo retirement have separate migration work.

## Decisions

- Render the production component directly. Establish the baseline using the demo configuration, current source and browser observations. A story may log callbacks and update parent props, but must not normalize dates, synthesize callbacks or redirect focus to simulate a desired result.
- Compare callbacks for both input flag settings, mount/reset, clearing, edits, Enter and blur. For a discrepancy, record the user action, props, displayed result and callback arguments. Keep proposed changes to production behavior outside this migration.
- Keep current theme stories. Add examples for masked editing, calendar limits and form events using real Datepicker instances. Expose the last parent value and event history separately so a stale parent value remains visible. Include a blur-driven parent and a change-driven parent.
- Scope browser interactions to the active instance and its dialog. Exercise clipboard insertion through the browser editing path, observe selectionStart/selectionEnd during edits and freeze the calendar date for Today scenarios.

## Legacy coverage map

Use the assertions in core/cypress/e2e/datepicker.cy.tsx as the baseline. In particular the case titles for 31–32 swap the masks and 38 exercises a dashed value.

| Demo cases | Carry into Storybook |
| --- | --- |
| 1–4, 15–18 | Label/input entry, both masks, calendar day selection, visible value, clear and field state |
| 5, 19 | Today availability, expanded to actual choice and out-of-range behavior |
| 6–10, 20–24 | Invalid input, recovery, both parent modes, error message and field state |
| 11–14, 25–30 | Month and year navigation with arrows and dropdowns |
| 31–35 | Middle edits, cursor movement, filtering letters and overflow input |
| 36–38 | Enter result, exit and callback count |
| 39–40 | Editable min/max controls, enabled boundary days and range updates after selection |
| 41 and errors-table.cy.tsx | Clearing invalid input, external error presentation and color recovery for the applicable masks |

Retain distinct assertions when combining repeated journeys. Keep the existing Storybook read-only case independently identifiable.

## Risks / Trade-offs

- An incidental callback sequence could become a permanent guarantee. Assert supported consumer behavior and report ambiguous observations separately.
- Story controls can conceal an incorrect callback by mirroring input DOM state. Render the actual callback arguments and parent state separately.
- Date and focus assertions can vary with machine time or portal focus. Fix the clock in date-dependent tests and use real focus transitions in the interactive runner.

## Migration Plan

Deliver this group on the migration branch with the existing Storybook scripts and Jenkins job. Keep demo-app runnable separately. Integrate the predecessor's storybook capability before archiving this delta. Package release remains gated on coverage of all component groups and the full Jenkins suite.

## Browser verification

The two interactive examples are `components-datepicker--change-driven` and `components-datepicker--blur-driven`. The following mapping uses test titles from `core/cypress/storybook/datepicker.cy.ts`. Each parent mode runs independently.

| Demo checks | Storybook checks |
| --- | --- |
| 1–2, 15–16 | reports partial, impossible, ranged and valid input; shows external errors independently of a valid entered date; observes parent loads, resets and user clears |
| 3–4, 17–18 | navigates months and years, selects a day and dismisses a browsed period |
| 5, 19 | checks Today for October (five fixed-clock ranges) |
| 6–10, 20–24 | reports partial, impossible, ranged and valid input; renders the demo parent error when the user clears the field |
| 11–14, 25–28 | navigates months and years, selects a day and dismisses a browsed period |
| 29–30 | commits month and year dropdown selections without a day click |
| 31–32 | edits a middle digit and keeps the remaining segments (fails in both masks) |
| 33, 35 | filters letters and exercises overflow input |
| 34, 36–38 | overwrites a middle digit with the arrow keys and commits on Enter; completes typed dates with Enter and Tab |
| 39–40 | updates inclusive calendar limits after selection |
| 41 and errors-table | reports partial, impossible, ranged and valid input; shows external errors independently of a valid entered date |

### Observations for separate review

- In Chrome, enter 19.02.2024, put the caret before the month, press Delete, then type 1. The field displays 19.2.2021 instead of 19.12.2024. With 2024-02-19, the result is 2024-2-11 instead of 2024-12-19. A second browser driver also observed selectionStart and selectionEnd at offset 9 just after Delete. Both legacy expectations are active Cypress checks.
- Replacing the selected month with a two-digit paste updates the date correctly in both stories. Chrome places the caret at offset 10. The Cypress helper dispatches a clipboard event and performs its default insertion as one browser edit.
- With an empty initial value, the journal includes onChange with null and true. Disable Register onRemove, load a date and click the cross: the field retains the date. With Use input change flag enabled, one typed digit is visibly invalid while onChange reports true.

Local verification on 2026-12-16: Datepicker Jest passed 93/93 (6 suites, 1 snapshot). The static Storybook build succeeded. The full Chrome Cypress run passed 89/91, including 30/32 Datepicker checks. The two active failures above block completion. Both interactive stories were exercised in the development and static catalogs, and the Datepicker spec was visible in the Chrome Cypress runner. Jenkins verification for this revision remains pending.
