# Tasks

## 1. Select entry point

- [x] 1.1 Extract SingleValueSelect and delegate through the existing default export. Run the existing Select tests for selection, clear, Escape, keyboard navigation and combobox semantics.
- [x] 1.2 Add discriminated props and dispatch true to internal MultiValueSelect. Verify TypeScript consumer examples infer IOption for single and IOption[] for multi, including imports through the published declaration entry point.

## 2. Controlled selection and presentation

- [x] 2.1 Render marks and the compact summary from activeElements. Add component tests through Select for empty, one and multiple values, external replacement, click toggles and typed numeric/string values.
- [x] 2.2 Capture selected-first order on opening and include selected options missing from elements. Test stable positions during toggles, regrouping on reopen and removal of a selected ID after an options refresh.
- [x] 2.3 Wire the clear control and existing disabled, readOnly and isNotClearable settings. Test callback order, empty payload, closure and prevention of disallowed edits.
- [x] 2.4 Verify selection-order payloads and no callback on reopen. Unmark an unavailable option and reselect it in place, then unmark it again and verify it disappears on reopen.
- [x] 2.5 Test clear-button visibility with query text alone, its accessible name and tooltip, and full selection reset during an active search.

## 3. Search and dropdown interaction

- [x] 3.1 Filter the ordered rows using an independent query and support optional creation. Test several selections with the same query, exact and partial matches, empty results, and creation while another option is selected.
- [x] 3.2 Implement keyboard highlight, Enter toggling and accessible multi-selection marks. Verify the highlighted option, selected options and listbox state through the public combobox.
- [x] 3.3 Handle field and portal focus together. Test clicks inside the popup, outside clicks, Tab and Escape, and verify a fresh query and retained selection on reopening.
- [x] 3.4 Run both Select mode suites and the package type/build checks. Confirm the standalone MultiSelect suite still passes.
- [x] 3.5 Test partial search and exact-match creation suppression for an unavailable selected ID. Verify Escape retains combobox focus, ArrowDown reopens, Tab advances, and Enter on empty results preserves query, selection and popup without emitting a change or submitting an enclosing form.
