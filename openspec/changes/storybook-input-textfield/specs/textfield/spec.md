## Purpose
Define how a labeled TextField accepts edits and reports them to its consumer.
## ADDED Requirements
### Requirement: Labeled controlled editing
TextField SHALL associate the label with its field and forward the configured Input editing behavior and field identity to the parent.
#### Scenario: Focus by label
- **WHEN** a user clicks the label for one of several TextFields
- **THEN** its associated input receives focus.
#### Scenario: Filter and report an edit
- **WHEN** a user enters `ff12аааа34` into the numeric example
- **THEN** the field displays `1234` and the parent receives the field name and the parsed string.
- **WHEN** a field configured to strip digits receives `fdfd67`
- **THEN** it displays `fdfd`.
#### Scenario: Clear the numeric field
- **WHEN** the user types 12345 and activates the field's clear button
- **THEN** onRemove receives the field name and empty string and the controlled field becomes empty.


### Requirement: Editing restrictions
The field SHALL distinguish disabled, read-only and editable fields with a hidden clear button.

#### Scenario: Navigate through restricted fields
- **WHEN** the user navigates with Tab
- **THEN** disabled fields are skipped and read-only fields accept focus and text selection for copying.
- **WHEN** the user tries to edit either restricted field
- **THEN** the value stays unchanged, the clear control stays hidden and neither change nor removal is reported.

#### Scenario: Remove text using the keyboard
- **WHEN** the user selects the contents of an editable isNotClearable field and presses Backspace
- **THEN** the parent receives an empty string through onChange without onRemove.

### Requirement: Controlled updates and callback timing
The field SHALL reflect values supplied by its parent without emitting edit callbacks. Immediate and debounced edits SHALL report the edited field name and final value.

#### Scenario: Parent replaces and resets
- **WHEN** the parent replaces an edited value and then resets the field
- **THEN** the field reflects both updates without an additional callback.

#### Scenario: Clear before a pending callback
- **WHEN** the user types and activates clear before the debounce interval expires
- **THEN** the parent receives one removal and the old value is never delivered.

#### Scenario: Reset a labeled field
- **WHEN** the parent empties the blurred field
- **THEN** the label returns to its empty, unfocused position.
