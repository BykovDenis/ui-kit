# Design

## Context

The core manifest mixes Storybook 10.4 and 10.6 packages. Its React/Vite project discovers package stories, enables Docs, accessibility and Vitest, and resolves workspace sources. The existing Cypress E2E configuration defaults to the demo server on port 3030. Jenkins builds core and icon before installing their tarballs into the demo app for browser tests.

## Goals / Non-Goals

Provide a repeatable path from a local story to a browser assertion against the static artifact. The Select scope covers every example on the demo Select route. Public Storybook hosting and demo retirement belong to later changes.

## Decisions

1. Align Storybook, React bindings, React/Vite and the three configured official addons at 11.0.4. Check peer and engine compatibility for independently versioned tools. Adapt main, preview, manager and Vitest integration as required while preserving existing story IDs and core workspace aliases. Verify the clean install on the Jenkins Node 24.14.1 runtime.
2. Extend the existing Select story file with a named controlled example modeled on the demo's client IDs. Use one theme for the interaction test and render-check both existing theme stories. Keep selection in React state and supply the real component with activeElements and onChange. The nested input, option list and rows participate through Select's public API. Tests navigate directly to the indexed story's iframe URL so the Storybook manager is outside the interaction path.
   The single-selection story displays three controlled fields and their selected values together, plus disabled string and object fields. The two Cypress specs group the original sixteen scenarios by selection mode. Mouse and keyboard selections must retain the option value type.
3. Keep the original multi-client test in the demo suite until demo retirement, with its existing command and discovery pattern. Give Storybook tests a separate Cypress spec pattern outside the demo discovery tree and a dedicated command with an overridable base URL. A single mixed suite with only a URL override would still discover tests for the wrong host.
4. On the shared Jenkins agent, serve the current static output on a build-specific port, check readiness and terminate the server on success or failure. Execute only the Storybook E2E command in the migration branch. Preserve unit and package builds. Skip the publish stage on the migration branch so a passing pilot cannot initiate a release.
5. Keep a short shared migration table under docs covering demo routes, manual examples and E2E suites, their owning change and status. Give each migrated scenario its own status. After the pilot, mark Select partially migrated, link the verified multi-client scenario and list its remaining cases. Group untouched components until their migration begins. Track standalone examples for publicly usable components such as Input even when a parent story exercises them. Record coverage of internal details under their public parent.

## Risks / Trade-offs

- A successful static build can still contain a broken preview. Compare the story index with the baseline and open existing examples in development and static builds.
- Source-based stories bypass tarball installation. Record the loss of that check on the migration map and revisit package-consumer verification before retiring the demo app.
- A green pilot covers one scenario. Use the migration map to reconcile all components, examples and browser checks before merge and publication.

## Migration Plan

Introduce and verify the independent Storybook command before switching Jenkins. Keep the demo command available throughout. If the branch's new CI stage fails to serve its artifact reliably, restore the previous E2E stage while correcting the failure. Merge the migration branch and resume normal publication only after the full migration passes.
