# Storybook migration

The baseline on feature/265-storybook has 47 named stories in 24 component files. The pilot belongs to `265-storybook-select`. A component is complete when its public examples and browser checks have been verified in the static catalog. Internal controls are exercised through their public parent.

| Public components or examples | Demo routes | Demo Cypress specs (under core/cypress/e2e) | Migration status |
| --- | --- | --- | --- |
| Select | /select | select | Complete · 17/17 Cypress scenarios passed in Jenkins |
| Input, TextField | /input, /textfield | input, text-field | Complete · Input 24/24, TextField 18/18 in the interactive runner and [Jenkins build #4](http://localhost:8080/job/UI%20Kit/job/feature%252F265-storybook/4/console) |
| Datepicker, MultiSelect, Switcher | /datepicker, /multi-select, /switcher | datepicker, multiselect, switcher | Pending |
| Checkbox, Radio, Tabs, Tab | /checkbox-e2e, /radio-e2e, /tabs-e2e | checkbox, radio, tabs | Pending |
| FileUploader, Popup | /file-uploader-e2e, /popup-e2e, /popup, /popup-event-accordion | file-uploader-e2e, popup-e2e | Pending |
| Table, TableHead, TableBody, TableRow, TableCell, TableColumnsVisible | /table, /errors-state | table, errors-table | Pending |
| FlexContainer, GridContainer, FormControl | /containers | containers | Pending |
| Icon | /icon | Manual | Pending |
| Home and composed examples | / | Manual | Pending |
| Button, Divider, IconButton, Label, LabelInteractive, List, ListItem, ProgressBar, StickyBottomPanel, Typography, WarningPanel | Catalog and composed examples | Manual | Pending |

Styles is the shared theme package. Public children such as ListItem and Input also have standalone usage to reconcile. The empty mixed-components Cypress file contributes no executable cases.

**Select pilot:** [Multi-client story](http://localhost:6006/iframe.html?id=components-select--multiple-clients&viewMode=story). The multi-client scenario passed in Chromium in [Jenkins build #1](http://localhost:8080/job/UI%20Kit/job/feature%252F265-storybook/1/console) at commit `c5097f5`. The [single-selection story](http://localhost:6006/iframe.html?id=components-select--single-selection&viewMode=story) groups string, number, object and disabled inputs. All 15 single-selection and 2 multi-selection checks passed against the static catalog in [Jenkins build #2](http://localhost:8080/job/UI%20Kit/job/feature%252F265-storybook/2/console) at commit `15139b0`. The extra browser case selects a filtered numeric option with Enter while an independent object field retains its selection. Keep the original demo checks runnable throughout migration.

**Release:** reconcile all rows before merging and publishing. The previous CI tested packed core and icon through demo-app. Revisit consumer-package verification before demo retirement.

## Run the suites independently

- From `core`, start Storybook with `npm run storybook`. In a second terminal in `core`, use `npm run cypress:open:storybook` to choose a browser and a spec, or `npm run cypress:run:storybook` for a headless run. To exercise a static build, run `npm run build-storybook`, serve `storybook-static` and set `CYPRESS_BASE_URL` to that server.
- Demo: from `demo-app`, run `npm start`. From `core`, run `npm run cypress:run`, or add `-- --spec cypress/e2e/select.cy.tsx` for the original Select suite.
