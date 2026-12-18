# Proposal

## Why

Popup measures its position on opening and listens for Escape on the document. Scrolling a container can separate it from its anchor, and one Escape can dismiss several panels. Establishing shared behavior now lets us verify it on Popup before building Dialog.

## What Changes

- Introduce an internal floating package backed by `@floating-ui/react`. Migrate Popup first and retain the legacy Portal for other components.
- Add optional anchor, placement, gap, focus and dismissal controls. Keep existing callers and the zero-argument close callback working.
- Support optional Popup theme defaults and coordinate Escape across independent panels. Preserve editing state during repositioning and stop positioning work on close.
- Verify StrictMode behavior. Defer continuous tracking of animated anchors and automatic bundle budgets in CI.
- Track layout changes, fit available space and coordinate interactions across nested panels and legacy portalled controls.
- Verify browser behavior and measure the cost in a packed consumer. Defer Dialog, animation, other component migrations and changes to the public exports map.

## Capabilities

### New Capabilities

- `portal` — Placement, focus and dismissal of anchored non-modal Popup content across portal boundaries.

### Modified Capabilities

## Impact

Affects core package dependencies, build order, lint boundaries, Popup types and implementation, Storybook, Jest, demo-app and Cypress. Select retains its existing selection and keyboard contract. Consumers keep importing `@dbykov-ui-kit/core/popup`.
