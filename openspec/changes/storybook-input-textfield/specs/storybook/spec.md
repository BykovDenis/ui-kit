## Purpose
Developers use the same interactive Storybook examples for manual exploration and browser regression checks across the UI Kit.
## ADDED Requirements
### Requirement: Interactive catalog
Storybook SHALL expose existing stories and the migrated interactive examples in both the development server and static catalog.
#### Scenario: Exercise Select
- **WHEN** a developer browses Select
- **THEN** both themes render, the single-selection example exposes strings, numbers, labeled objects, disabled state and selected values, and the multi-client example supports the pointer, keyboard and clearing behavior in the [Select specification](../select/spec.md).
#### Scenario: Inspect controlled fields
- **WHEN** a developer opens Input or TextField in either catalog
- **THEN** both theme examples are available and the component's interactive examples expose its migrated demo configurations, editable values and parent callback results.
### Requirement: Independent showcase E2E run
Jenkins SHALL execute the complete migrated Storybook Cypress suite against the migration build's own static catalog. Developers SHALL be able to run each component spec interactively or headlessly and run the legacy demo suite separately.
#### Scenario: Run all migrated groups
- **WHEN** the migration branch runs browser E2E
- **THEN** it covers the sixteen legacy Select scenarios, fourteen Input scenarios and eight TextField scenarios plus their additional migrated assertions.
- **AND** an unavailable required story or a failed assertion fails the run.
#### Scenario: Select a suite locally
- **WHEN** a developer uses the Storybook Cypress runner
- **THEN** Input and TextField can each be selected and watched independently.
- **WHEN** a developer invokes the demo E2E command against the running demo
- **THEN** the original suite including the multi-client Select case runs independently of Storybook.
