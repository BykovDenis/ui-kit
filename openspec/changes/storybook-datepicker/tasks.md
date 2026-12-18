# Tasks

## 1. Interactive Datepicker examples

- [x] 1.1 Add masked editing, calendar limits and form-event examples alongside existing themes. In development and static Storybook verify both masks, editable parent controls, distinct parent value and ordered callback arguments/counts.
- [x] 1.2 Provide change-driven and blur-driven examples with an external focus target. Open each from the catalog and confirm the existing read-only test still resolves its story URL.

## 2. Editing, validation and form events

- [x] 2.1 Test existing validation for empty, partial, impossible, out-of-range and valid dates in both input flag settings. Compare displayed errors, recovery and actual callback arguments, including with an external error.
- [x] 2.2 Exercise keyboard and cross clearing, mount, parent replacement and null reset. Inspect the actual event history with and without onRemove and report any discrepancy with reproduction steps.
- [ ] 2.3 Exercise typing, letter filtering, overflow, deletion and browser paste in both masks. Assert parent text and caret position after middle edits and replacement of a selected month.
- [x] 2.4 Exercise Tab, Enter, Escape and internal calendar focus transitions. Verify browser focus and parent events against the existing supported behavior in change-driven and blur-driven examples.

## 3. Calendar and restrictions

- [x] 3.1 Cover day selection, navigation arrows and month/year dropdowns in both masks. Verify displayed date and parent value after selection and after outside dismissal.
- [x] 3.2 Test editable min/max controls after selection, selectable boundary days, blocked days and manual out-of-range input. Observe the displayed value, error and callbacks. Check Today with frozen time inside, at each endpoint and outside the range.
- [x] 3.3 Verify readOnly separately from disabled and isNotClearable. Assert focusability, calendar access, clear affordance and value preservation or editing as applicable.

## 4. Migration verification

- [x] 4.1 Cross-reference every legacy case in the design map and each Datepicker assertion in errors-table against named Storybook checks. Record shared coverage for duplicates and verify date errors, clear recovery and theme presentation.
- [x] 4.2 Run Datepicker Jest tests and build Storybook from core. Run Datepicker Cypress against the served static build and confirm it can be selected in cypress:open:storybook.
- [ ] 4.3 Verify the full migrated Storybook Cypress suite in Jenkins against this revision's static catalog and record the build and result before closing the change.
