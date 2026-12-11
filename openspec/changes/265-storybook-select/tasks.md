# Tasks

## 1. Upgrade the existing catalog

- [x] 1.1 Record the baseline story inventory and create a compact migration map under docs. Reconcile component entries, demo routes, manual examples and Cypress suites with the map, including the remaining Select cases. Verify public components have entries for standalone use and internal details are accounted for under their public parent.
- [x] 1.2 Align Storybook and its configured first-party framework and addons at 11.0.4 in core/package.json and the lockfile. Verify a clean core install with the Jenkins Node version and check resolved versions.
- [x] 1.3 Adapt Storybook and its Vite/Vitest integration for the upgrade. Run the existing storybook and build-storybook scripts, compare the catalog IDs with the baseline, and verify both light and dark Select stories render in both modes.

## 2. Exercise Select from its story

- [x] 2.1 Add a controlled multi-client story beside the existing Select examples. Verify keyboard and mouse selection, the closed summary, selected rows on reopen and the empty state after clearing.
- [x] 2.2 Provide independent Cypress discovery and commands for both targets. Document how to start each target and run its suite. Run the original multi-client test through the demo command to verify it remains independently executable. Verify the demo command still discovers the demo tests and the Storybook command runs with the demo server stopped.
- [x] 2.3 Reproduce the sequence from core/cypress/e2e/select.cy.tsx at the direct story URL in Chromium, using one theme. Select 111 with Enter, click 121, then press Enter to deselect and again to reselect 121. Assert the toggle, close with Escape, check `Выбрано: 2`, reopen and assert exactly 111 and 121 are marked. Activate `Очистить выбор` and verify the field is empty.

## 3. Switch the migration branch CI

- [x] 3.1 Replace the demo E2E stage on the migration branch with build, serve, readiness check, Cypress and cleanup for the static catalog. Verify an unavailable story or failed assertion returns a failing result and releases the server.
- [x] 3.2 Exclude migration-branch builds from the publish stage. Verify a branch build completes unit tests, package builds and Storybook E2E without starting demo E2E or prompting for publication.
- [x] 3.3 Record the successful branch build and story reference in the migration map. Verify Select is marked partially migrated, the multi-client scenario is marked complete, and the outstanding Select scenarios are listed for subsequent changes.

## 4. Complete Select coverage

- [x] 4.1 Show controlled string, number and object inputs and both disabled fixtures in the single-selection story. Verify selection preserves label and value type.
- [x] 4.2 Exercise all sixteen demo Select cases against the matching stories, including creation, clearing, keyboard navigation, pointer targeting, dismissal and ARIA.
- [ ] 4.3 Verify the expanded suite in Jenkins and record its build in the migration map.
