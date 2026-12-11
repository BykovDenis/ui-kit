# Component showcase

## Purpose

Developers can explore UI Kit examples and reproduce their browser checks using the same interactive stories.

## ADDED Requirements

### Requirement: Interactive catalog
The showcase SHALL expose existing stories and the multi-client Select example in both the development server and the static catalog.

#### Scenario: Open a component example
- **WHEN** a developer browses Select in either catalog
- **THEN** the light and dark examples both render, and the interactive multi-client example is available.

#### Scenario: Inspect and clear a selection
- **WHEN** a developer opens the example, selects 111 with Enter, clicks 121 and presses Enter
- **THEN** 111 remains selected and 121 is unselected
- **WHEN** the developer presses Enter again and closes the list with Escape
- **THEN** the field shows `Выбрано: 2` and reopening shows exactly 111 and 121 selected
- **WHEN** the developer activates `Очистить выбор`
- **THEN** the field returns to its empty state.

### Requirement: Independent showcase E2E run
The migration branch SHALL exercise migrated scenarios against its own static showcase build and report their outcome independently of the demo application.

#### Scenario: Run the pilot in CI
- **WHEN** Jenkins runs browser E2E on the migration branch
- **THEN** Cypress runs the multi-client scenario in one story theme against Storybook alone
- **AND** a missing story or failed selection assertion fails the build.

#### Scenario: Run legacy scenarios during migration
- **WHEN** a developer runs the demo E2E command against the running demo application
- **THEN** Cypress executes the demo suite, including the original multi-client Select test, independently of the Storybook server.
