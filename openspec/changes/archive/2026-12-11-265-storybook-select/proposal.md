# Proposal

## Why

Developers can browse Select themes in Storybook, but exercising the multi-client example requires the demo application. Running the same example interactively and in Jenkins gives subsequent component migrations a working reference.

## What Changes

- Upgrade the core Storybook toolchain to 11.0.4 and preserve the existing catalog.
- Exercise both modes of Select against the static build. Show string, numeric and object inputs together, retain the two disabled examples, and cover all interactions from the demo Select suite.
- Switch the migration branch's automated browser E2E stage to Storybook. Keep the demo application and its standalone test command available.
- Start a compact migration map covering manual examples and browser checks. Track later groups in separate changes on the same branch.

## Capabilities

### New Capabilities

- `component-showcase` covers browsing component examples and exercising those examples in browser E2E runs.

### Modified Capabilities

## Impact

Affects core development dependencies, Storybook and Cypress configuration, Select stories, Jenkins and migration documentation. The [Select specification](../../specs/select/spec.md#multiple-selection) defines multiple-selection behavior for the pilot. Release and retirement of the demo application belong to the completed migration.
