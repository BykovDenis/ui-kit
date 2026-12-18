# Select Specification

## Purpose

Define how users select, inspect and clear options in the Select component.

## Multiple selection

With `isMulti` enabled, the requirements from **Controlled selection** through **Clear selection** apply.

## Requirements

### Requirement: Controlled selection
Select with `isMulti` enabled SHALL render the selection supplied in `activeElements` and emit the complete next array of options on user changes. Option identity SHALL be determined by value.

#### Scenario: Toggle an option
- **WHEN** A is selected and the user clicks B
- **THEN** onChange receives [A, B] once and the dropdown stays open
- **WHEN** the parent supplies [A, B] and the user clicks A
- **THEN** onChange receives [B]

#### Scenario: Selection order is independent of row order
- **WHEN** the available options are A, B, C and the user selects C then A
- **THEN** onChange receives [C, A] after the second selection
- **AND** reopening the list preserves that array and emits no change

#### Scenario: Options refresh or parent replaces selection
- **WHEN** A and B are selected and the available options refresh to include only B
- **THEN** both stay selected without a change event and A is available to inspect and remove on opening
- **WHEN** the parent replaces the selection with an empty array or null
- **THEN** the field and all selection marks reflect the empty selection without a change event

### Requirement: Compact field and stable option order
The closed field SHALL display its empty state for zero selections, the option label for one, and `Выбрано: N` for two or more. Opening SHALL place marked options first in one list. Toggling marks SHALL preserve row positions until reopening.

#### Scenario: Inspect and edit the selection
- **WHEN** the user opens the field with B selected from A, B, C
- **THEN** B is marked first and A and C follow
- **WHEN** the user marks C and unmarks B
- **THEN** both rows retain their positions with their current marks
- **WHEN** the field closes and reopens
- **THEN** the closed summary was C and the reopened list starts with C marked

#### Scenario: Undo removal of an unavailable option
- **WHEN** the user unmarks a selected option absent from the available options
- **THEN** its row stays in place and can be selected again during this opening
- **WHEN** the user leaves it unmarked and reopens the dropdown while it is still unavailable
- **THEN** its row is absent

### Requirement: Search and focus
Multi-value Select SHALL retain the typed search and keep the dropdown open across toggles by click or Enter. Escape, outside click or focus leaving the component SHALL close it and preserve the selection. Reopening SHALL start with an empty search.

#### Scenario: Select several search matches
- **WHEN** a user types 123, selects a matching row, uses the arrow keys to highlight another match and presses Enter
- **THEN** both options are selected, the search still reads 123 and the list stays open

#### Scenario: Leave the field
- **WHEN** the user presses Escape, tabs out of the component or clicks outside the open field and popup
- **THEN** the list closes and the selection summary is visible
- **WHEN** the user reopens it
- **THEN** all selected options are visible at the start of the unfiltered list

#### Scenario: Continue with the keyboard after Escape
- **WHEN** Escape closes the dropdown
- **THEN** focus stays on the combobox, where ArrowDown reopens the list or Tab moves to the next focusable control

#### Scenario: Press Enter with no matching option or creation action
- **WHEN** the open dropdown has no results or creation action and the user presses Enter inside a form
- **THEN** the list stays open with the same query and selection, without calling onChange or submitting the form

### Requirement: Optional creation
The component SHALL offer the existing Select creation action for a nonempty query without an exact label match only when `isCreatable` is enabled.

#### Scenario: Create while filtering
- **WHEN** the user activates the creation action with A already selected
- **THEN** onChange includes A and the newly created option and the current search stays open

#### Scenario: Search without creation
- **WHEN** creation is disabled and no option matches
- **THEN** the result list is empty and typing leaves the selection intact

#### Scenario: Search for a retained selection
- **WHEN** selected ID 12345 is absent from the available options and the user searches for 345
- **THEN** the matching marked row is available to inspect and toggle
- **WHEN** the user searches for its full label with creation enabled
- **THEN** the existing row is shown without a duplicate creation action

### Requirement: Clear selection
The clear control SHALL appear only for a nonempty selection when clearing is enabled. Its accessible name and tooltip SHALL be `Очистить выбор`. It SHALL clear the whole selection even during search.

#### Scenario: Search with an empty selection
- **WHEN** the user enters a query with no selected values
- **THEN** the clear-selection control stays hidden

#### Scenario: Clear two selected options
- **WHEN** the user activates the clear control while searching with A and B selected
- **THEN** the optional onRemove callback receives the field name and null, followed by onChange receiving an empty array
- **AND** the dropdown closes and the cleared field shows its empty state once the parent applies the change

### Requirement: Single selection preserves option values
With single selection, Select SHALL accept strings, numbers and labeled options. Selecting an existing option by pointer or keyboard SHALL display its label and pass its original value and type to onChange.

#### Scenario: Select a filtered option
- **WHEN** a user selects the matching option after filtering a list of strings or numbers
- **THEN** selecting the string `three` returns the string `three`, and selecting the number `532` returns the number `532`.

#### Scenario: Select an object by its label
- **WHEN** a user selects the option with label `Июль` and value `"6"`
- **THEN** the field displays `Июль` and onChange receives an option with the string value `"6"`.

#### Scenario: Parent replaces or clears the selection
- **WHEN** the parent supplies a different activeElement or clears it
- **THEN** the field reflects the supplied selection without emitting onChange or onRemove.

### Requirement: Single selection respects editing restrictions
A disabled or read-only single Select SHALL keep its dropdown closed, including when the parent enables the restriction while the dropdown is open.

#### Scenario: Lock the field
- **WHEN** an open single Select becomes disabled or read-only
- **THEN** the list closes and activation of the field or its label cannot reopen it while the restriction applies.
