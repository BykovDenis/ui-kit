# Design

## Context

In `core/packages/select/src/index.tsx`, typing clears the active option so its label can act as a query. Selecting a row restores the label and closes the portal. Those transitions suit one value. The existing standalone MultiSelect has its own props, selected-item controls and default-selection semantics.

## Goals / Non-Goals

Keep one public Select entry point and give each mode ownership of its interaction state. Dashboard integration and redesign of the standalone MultiSelect are outside this change.

## Decisions

- Dispatch on `isMulti` at the public boundary. Move the current implementation to SingleValueSelect and introduce an internal MultiValueSelect. Adding branches throughout the current handlers would couple two different selection and focus lifecycles. Reuse the field and list styling, portal and applicable normalization/filter helpers.
- Discriminate the public props on a literal flag. Omitted or false uses the existing single props. True requires `activeElements: IOption[] | null` and types `onChange` as an array callback. Preserve the existing single-mode type for consumers that extend ISelect. Check source and published declaration entry points together.
- Derive marks and summary from props. Keep query and keyboard highlight local. On opening, capture the order of selected values and available options, including selected options absent from the results. Deduplicate by typed value, retaining the distinction between number and string. Use the original option for mouse and keyboard events so numeric IDs survive DOM serialization.
- Apply search to the ordered rows. For options refreshed during interaction, preserve surviving row order, keep selected entries available and append newly available options. Recompute selected-first order on the next opening. Sorting by live marks on each render would move the row under the pointer.
- Treat field and portal as one interaction boundary. Keep focus on the combobox during option activation, expose a multi-selectable listbox with per-option selection state, and distinguish the highlighted option from its checked state. Reuse Select's case-insensitive exact-label rule for creation.

### Interaction details

- Build each callback array from the parent's current selection. Append additions and remove only the toggled value, preserving the relative order of the others. Reopening only changes presentation.
- Keep the option record for an unavailable selection in the open list even after deselection. Search and exact-label checks use these retained rows as well as available options. On reopening, rebuild rows from the latest props so an unavailable, unmarked row drops out.
- Bind clear-button visibility to selection count and the clearability setting independently of query text. Use `Очистить выбор` for its accessible name and tooltip.
- Escape closes the popup with focus on the combobox. ArrowDown can reopen it and Tab can advance normally. Consume Enter when the open list has no actionable row so an enclosing form cannot submit.

## Risks / Trade-offs

- A portalled click can look like an outside click or cause premature blur. Verify real click sequences, Escape and Tab using the public component.
- Selection may outlive its source options. Render the retained label supplied by the parent and allow independent removal.
- Existing code may have supplied the formerly inert flag or a widened boolean. Check repository call sites and exported types. Consumers enabling multi mode must supply its array contract.
