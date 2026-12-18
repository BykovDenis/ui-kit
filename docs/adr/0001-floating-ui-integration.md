# Keep Floating UI behind the UI Kit component API

Popup, Select, MultiSelect and Datepicker each calculate positions and handle dismissal independently. We chose `@floating-ui/react` for positioning, focus management, portals and nested floating trees. We accept the additional dependency and bundle size to reduce the number of browser and keyboard interactions we must maintain ourselves.

## Considered options

- Maintaining our own positioning and interaction logic would give us full control but require us to handle scrolling containers, viewport boundaries and nested focus behavior across components.
- Using `@floating-ui/react-dom` would cover positioning while leaving focus and dismissal coordination to the UI Kit.

## Consequences

- Route Floating UI imports through the internal `floating` package and enforce this boundary with ESLint. Share recurring behavior and re-export specialized hooks internally when no adaptation is needed. Keep Floating UI types out of public component contracts.
- Start with Popup in `enhance-portal`. Preserve existing callers and test changes to placement, focus and nested dismissal. Keep the existing internal Portal for Select, MultiSelect and Datepicker until each migrates separately.
- Coordinate Escape and completed outside clicks in the shared UI Kit floating package. The vendor dismissal hook can skip a newly mounted unrelated portal or let a child that opts out suppress an eligible parent.
- Declare Floating UI as a runtime dependency of the published core package and keep it external in component builds. Compare consumer bundles before and after migration and check for duplicate copies and unused imports.
