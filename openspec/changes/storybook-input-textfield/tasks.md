# Tasks

## 1. Input

- [x] 1.1 Extend the Input catalog with independently controlled examples for the eight demo configurations. Open them alongside LightTheme and DarkTheme and verify field identity, displayed value and callback output are readable.
- [x] 1.2 Add core/cypress/storybook/input.cy.ts covering the outcomes of legacy cases 1–14, including exact grouping after blur, invalid prefixes, trimming and bounds on digit-filtered text. Check the agreed editing restrictions, bounds, formatting cycle, parent resets, debounce and clear callbacks. From core with Storybook running, verify `npm run cypress:run:storybook -- --spec cypress/storybook/input.cy.ts`.

## 2. TextField

- [x] 2.1 Extend the TextField catalog with the four labeled demo configurations. Verify distinct label targets, independently editable fields and visible callback results alongside existing themes.
- [x] 2.2 Add core/cypress/storybook/textfield.cy.ts covering legacy cases 1–8, a multi-group numeric display, callback values and types, label focus and the clear payload, restrictions, parent resets and debounce. From core with Storybook running, verify `npm run cypress:run:storybook -- --spec cypress/storybook/textfield.cy.ts`.

## 3. Integration

- [x] 3.1 From core, run `npm run cypress:open:storybook`, select each new spec and observe the edits in the runner. Verify existing local Cypress demo commands still target their own suite.
- [x] 3.2 Verify the migration branch Jenkins run builds the static catalog and passes the full Storybook Cypress suite including Select and both new specs. Record the build and results before archive.

On 2026-12-15 both specs passed after selection in the interactive Electron runner (Input 24/24, TextField 18/18). The demo scripts still use the default Cypress configuration on port 3030. [Jenkins build #4](http://localhost:8080/job/UI%20Kit/job/feature%252F265-storybook/4/console) verified commit `f3d0102` with 60/60 Storybook checks across five specs and finished successfully.

## Workflow follow-up

- At sync/archive, verify ownership under storybook, input and textfield, the existing select contract and links, and removal of the obsolete empty component-showcase master. Validate the resulting master specs.
