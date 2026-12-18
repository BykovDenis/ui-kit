## Purpose

Datepicker supports masked date entry and calendar selection in forms. These scenarios capture behavior already exercised by the existing demo regression suite.

## ADDED Requirements

### Requirement: Masked input and editing
Datepicker SHALL display entered dates in the configured mask and support editing individual date segments.

#### Scenario: Enter digits in either mask
- **WHEN** a user types 01042024 in dd.MM.yyyy or 20240401 in yyyy-MM-dd
- **THEN** the field displays 01.04.2024 or 2024-04-01 respectively.

#### Scenario: Replace a middle digit
- **WHEN** the user edits the month in the middle of a populated date
- **THEN** the resulting displayed date retains the day and year.

### Requirement: Calendar selection and range
Datepicker SHALL support selecting a day, changing a populated date through the month and year lists, and restricting the available days to the configured range.

#### Scenario: Select a month for a populated field
- **WHEN** the displayed date is 03.04.2024 and the user selects September in the month list
- **THEN** the field displays 03.09.2024.

#### Scenario: Select a year for a populated field
- **WHEN** the displayed date is 03.09.2024 and the user selects 2025 in the year list
- **THEN** the field displays 03.09.2025.

#### Scenario: Inspect available days after a limit changes
- **WHEN** the parent updates a date limit and the user opens the calendar
- **THEN** dates outside the updated range are disabled and dates on the inclusive boundaries are selectable.

### Requirement: Read-only field
A read-only Datepicker SHALL allow the user to focus its displayed date while preventing edits.

#### Scenario: Click a populated read-only field
- **WHEN** the user clicks the field
- **THEN** it receives focus, retains its date, keeps its calendar closed and disables the clear action.
