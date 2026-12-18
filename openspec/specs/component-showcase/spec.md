# component-showcase Specification

## Purpose

Developers can explore UI Kit examples and reproduce their browser checks using the same interactive stories.

## Requirements

### Requirement: Interactive catalog
The showcase SHALL expose existing stories and the single- and multi-selection Select examples in both the development server and the static catalog.

#### Scenario: Open a component example
- **WHEN** a developer browses Select in either catalog
- **THEN** the light and dark examples both render, and the interactive multi-client example is available.

#### Scenario: Exercise Select in the catalog
- **WHEN** a developer opens the single-selection story
- **THEN** string, number, labeled-object and disabled examples are available together, with the selected values visible.
- **WHEN** the developer opens the multi-client story
- **THEN** the interactive example supports the keyboard, pointer and clearing scenarios defined in the [Select specification](../select/spec.md).

### Requirement: Independent showcase E2E run
The migration branch SHALL exercise migrated scenarios against its own static showcase build and report their outcome independently of the demo application.

#### Scenario: Run the pilot in CI
- **WHEN** Jenkins runs browser E2E on the migration branch
- **THEN** Cypress exercises all sixteen demo Select scenarios against the matching single- or multi-selection story
- **AND** a missing story or failed selection assertion fails the build.

#### Scenario: Run legacy scenarios during migration
- **WHEN** a developer runs the demo E2E command against the running demo application
- **THEN** Cypress executes the demo suite, including the original multi-client Select test, independently of the Storybook server.
