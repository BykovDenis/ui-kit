# Proposal

## Why

A dashboard user filtering the ЕПК ID клиента column needs to select several clients, see that the filter is active and inspect its members within a single compact field. UI Kit consumers already use Select for searchable dropdowns.

## What Changes

- Activate the declared `isMulti` flag on Select with a controlled selection and an array-valued change callback.
- Show one label or a selection count in the field. Put selected options first on opening and keep rows in place while toggling.
- Support repeated selection during search, keyboard interaction, optional creation and clearing the entire selection.
- Cover both public Select modes with component tests.

## Capabilities

### New Capabilities

- `select-multiple-values` covers selection, display and interaction in the multiple-value mode of Select.

### Modified Capabilities

## Impact

Work belongs in `core/packages/select`, including its public TypeScript declarations and tests. The separate MultiSelect package retains its existing API. The dashboard supplies the use case. Wiring its filter and request parameters belongs to the consuming application. Existing callers passing true to the previously inert flag will need the multi-value props.
