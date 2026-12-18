# Proposal
## Why
Input and TextField already have theme stories, but their 22 demo browser scenarios still depend on a separately running application. This is the next group after Select in [Trello #61](https://trello.com/c/afvpzYyP), which tracks the whole library.
## What Changes
- Add interactive, controlled Input and TextField examples and independently selectable Storybook Cypress specs. Cover the existing demo outcomes and show what the parent receives.
- Generalize the pilot catalog and CI contract for successive groups and move its ownership to the Storybook capability.
- Restore native read-only keyboard focus and selection in Input and TextField. Cancel pending edits on clear.
## Capabilities
### New Capabilities
- `input` — editing, filtering, display formatting and clear behavior.
- `textfield` — labeled editing, focus and forwarded callbacks.
- `storybook` — successor to the catalog and independent E2E requirements.
### Modified Capabilities
- `component-showcase` — retire both requirements after transferring them to `storybook`.
## Impact
The change affects stories under core/packages, browser specs under core/cypress/storybook and OpenSpec ownership. The existing CI command discovers these specs. Local demo E2E remains available throughout migration. Package publication and demo-app retirement belong to the library-wide milestone.
