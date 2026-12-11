# Storybook migration

The baseline on feature/265-storybook has 47 named stories in 24 component files. The pilot belongs to `265-storybook-select`. A component is complete when its public examples and browser checks have been verified in the static catalog. Internal controls are exercised through their public parent.

| Public components or examples | Demo routes | Demo Cypress specs (under core/cypress/e2e) | Migration status |
| --- | --- | --- | --- |
| Select | /select | select | All 16 scenarios pass locally · expanded Jenkins run pending |
| Input, TextField | /input, /textfield | input, text-field | Pending |
| Datepicker, MultiSelect, Switcher | /datepicker, /multi-select, /switcher | datepicker, multiselect, switcher | Pending |
| Checkbox, Radio, Tabs, Tab | /checkbox-e2e, /radio-e2e, /tabs-e2e | checkbox, radio, tabs | Pending |
| FileUploader, Popup | /file-uploader-e2e, /popup-e2e, /popup, /popup-event-accordion | file-uploader-e2e, popup-e2e | Pending |
| Table, TableHead, TableBody, TableRow, TableCell, TableColumnsVisible | /table, /errors-state | table, errors-table | Pending |
| FlexContainer, GridContainer, FormControl | /containers | containers | Pending |
| Icon | /icon | Manual | Pending |
| Home and composed examples | / | Manual | Pending |
| Button, Divider, IconButton, Label, LabelInteractive, List, ListItem, ProgressBar, StickyBottomPanel, Typography, WarningPanel | Catalog and composed examples | Manual | Pending |

Styles is the shared theme package. Public children such as ListItem and Input also have standalone usage to reconcile. The empty mixed-components Cypress file contributes no executable cases.

**Select pilot:** [Multi-client story](http://localhost:6006/iframe.html?id=components-select--multiple-clients&viewMode=story). The multi-client scenario passed in Chromium in [Jenkins build #1](http://localhost:8080/job/UI%20Kit/job/feature%252F265-storybook/1/console) at commit `c5097f5`. The [single-selection story](http://localhost:6006/iframe.html?id=components-select--single-selection&viewMode=story) groups string, number, object and disabled inputs. The expanded static-catalog suite passed locally: 14 single-selection checks and 2 multi-selection checks. Keep the original demo checks runnable throughout migration.

**Release:** reconcile all rows before merging and publishing. The previous CI tested packed core and icon through demo-app. Revisit consumer-package verification before demo retirement.

## Run the suites independently

- Storybook: from `core`, run `npm run storybook`. In another terminal in `core`, run `npm run cypress:run:storybook`. To exercise a static build, run `npm run build-storybook`, serve `storybook-static` and set `CYPRESS_BASE_URL` to that server.
- Demo: from `demo-app`, run `npm start`. From `core`, run `npm run cypress:run`, or add `-- --spec cypress/e2e/select.cy.tsx` for the original Select suite.
