## Purpose
Define editing, normalization and parent callback behavior for controlled Input fields.
## ADDED Requirements
### Requirement: Controlled text editing
Input SHALL expose the configured name and edited string to the parent and apply the configured removal expression to user input.
#### Scenario: Preserve or filter text
- **WHEN** a user enters mixed text in an unrestricted field
- **THEN** the field preserves the text and onChange supplies its name and the entered string.
- **WHEN** a digits-only removal rule processes `fds8908f90ds9f`
- **THEN** the resulting value is `8908909`.
#### Scenario: Remove a restricted prefix or surrounding spaces
- **WHEN** the demo prefix rule processes the keystrokes `pg_ff6ewe`
- **THEN** the field displays `ff6ewe`.
- **WHEN** the trim example receives spaces around that text
- **THEN** it displays `pg_ff6ewe` without surrounding spaces.
### Requirement: Formatted and clearable values
Input SHALL support grouped display on blur and clearing a populated field.
#### Scenario: Group digits on blur
- **WHEN** the user types 12345678 in the grouped example and leaves the field
- **THEN** the display reads `12 345 678` with nonbreaking spaces.
#### Scenario: Digit-filtered text with bounds
- **WHEN** a text input with the demo digit filter and min/max of 1 and 5000 is edited to 0, 6000 or empty and blurred
- **THEN** each edit remains visible as entered.
#### Scenario: Activate the clear control
- **WHEN** the user activates clear on a populated clearable Input
- **THEN** onRemove supplies the field name and empty string and the controlled field can display an empty value.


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
- **THEN** the field reflects both updates without an additional callback, including when an earlier edit is still waiting for debounce.

#### Scenario: Clear before a pending callback
- **WHEN** the user types and activates clear before the debounce interval expires
- **THEN** the parent receives one removal and the old value is never delivered, including when clicking clear blurs a grouped field.

#### Scenario: Bound numeric edits
- **WHEN** a number input with bounds 1 and 5000 receives 0, 345 or 6000
- **THEN** the displayed and reported values are respectively 1, 345 and 5000.

#### Scenario: Edit grouped digits again
- **WHEN** a grouped field regains focus after blur
- **THEN** it exposes editable ungrouped digits and formats the next edit on blur, even when its callback reaches the parent later.
