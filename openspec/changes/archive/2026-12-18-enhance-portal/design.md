# Design

## Context

Popup currently measures a zero-height marker at the parent bottom edge with a 2px gap. Its document keyup listener closes every open instance independently. Existing tests cover accessible naming, focus restoration, explicit width and stacking order. Legacy Portal renders directly into document.body and is bundled into individual components.

## Goals / Non-Goals

Keep Popup controlled, non-modal and usable without a provider. Preserve SSR safety, theme identity and the existing import path. The first migration must work with legacy controls. Dialog, animation, redesigning stacking levels and enforcing package exports remain separate work.

## Decisions

### Package boundary

Follow ADR 0001. Build private `core/packages/floating` before Popup in `core/build.sh`. Import through `@dbykov-ui-kit/floating` so Rollup uses shared sibling ESM/CJS output. A relative source import risks independent context instances. Keep the package internal by convention and omit public entry points and documentation. Deep imports remain technically possible.

Add `@floating-ui/react` to the published core dependencies and externalize it in the floating build. Reuse vendor primitives internally and abstract repeated policy only. Enforce `no-restricted-imports` for the dependency and subpaths outside floating. Use a scoped ESLint configuration if existing legacy plugins prevent this check. Avoid a repository-wide lint migration.

### Geometry

Use the explicit element or derive the parent reference rectangle from the existing positioning context. Preserve the original marker edge for default placement. Measuring just the zero-height marker for a flipped panel would cover the anchor. Apply the gap once (default 2px), then flip, shift, size and detect reference clipping. Recompute available dimensions on each update so a previously constrained panel can expand. Keep explicit CSS widths within bounds, use internal overflow and move the default z-index 2147483647 to a named shared constant.

Run autoUpdate only with an open panel and attached reference. Clean up observers on change, close and unmount. Keep hidden content mounted and inaccessible while fully clipped, observing for re-entry. Treat an explicitly supplied but unresolved anchor as temporarily unavailable to avoid flashing at the parent.

### Public contract

Expose UI Kit types for the twelve placements and PopupCloseReason from the Popup entry. Add optional anchorRef, placement, offset, autoFocus (true), closeOnEscape (true), closeOnOutsideClick (false) and onCloseRequest. Map completed gestures to the two public reasons. Prefer onCloseRequest and fall back to zero-argument onClose. Extending onClose directly changes its invocation contract. Read current callbacks without rerunning focus setup on every render.

### Ownership and focus

Create a FloatingTree at the outermost Popup and register descendants as nodes. Use FloatingPortal and non-modal FloatingFocusManager with initial focus on the panel unless disabled. Restore focus on keyboard closure without stealing focus from a newly clicked control. Avoid reading document during server rendering.

Route dismissal through one path per gesture. Configure outside press to reach eligible ancestors and prevent Escape from reaching a parent, including when the child disables Escape. Preserve the existing keyup regression case and suppress a second dismissal across keydown and keyup if the child unmounts mid-gesture.

Use React ancestry and registered portal roots to propagate visibility and identify owned events across DOM boundaries. Keep legacy body rendering intact. Evaluate outside dismissal for each eligible panel independently. The vendor outside-press filter can skip newly mounted unrelated portals and suppress a parent when a child opts out. Use the same document-level ownership registry for click and Escape routing.

### Interaction and lifecycle

- Allow independent panels to stay open. Opening or interacting with a panel makes its branch active. Escape targets only the deepest active panel in the most recently active branch. Respect `defaultPrevented`. An open Select (single or multi-value), MultiSelect or Datepicker handles Escape first. The next press can reach Popup.
- A click on the anchor belongs to its owner. Request outside dismissal only for a completed click that starts and ends outside the anchor, panel and descendants. Ignore cancelled gestures and text selection that crosses the boundary. Tab leaving the panel never requests dismissal.
- If the anchor becomes fully clipped or detached, keep the open content mounted but hidden. Release focus inside it without scrolling the page. When the anchor returns or the ref points to a replacement, realign without taking focus. Ordinary repositioning preserves child state, focus and caret.
- Closing via `isOpen={false}` unmounts content and stops all positioning work. Keep control declarative. Verify StrictMode setup and cleanup without duplicate observers, callbacks or focus changes.

### Theme and performance

- Resolve `placement`, `offset`, `closeOnEscape` and `closeOnOutsideClick` independently in Popup. Explicit props take priority over `theme.components.Popup`, then UI Kit defaults. Respect explicit `false` and `0`. Keep styling and theme dependencies out of the internal floating package.
- Keep continuous animation-frame tracking off. Defer animated anchors, imperative controls, keep-mounted behavior and automatic CI size limits. Measure the bundle delta for this change. Build only the shared functionality Popup uses today.

Track activation across independent roots in the shared package, scoped to the owner document. Remove registrations on cleanup. Capture the gesture origin before focus changes. Check cancellation after descendants have handled the event and guard the matching keyup even if its original target disappears.

Separate the lifetime of mounted content from that of the reference element. Observe reference replacement only while open. Rebind positioning when the element changes and use stable child identity across flips. Reserve initial focus for opening. Theme options belong in the optional Popup section of the styles contract and must use UI Kit types without importing the Popup runtime.

## Risks / Trade-offs

- Extra bundle cost → compare equivalent production builds of a packed core consumer with and without Popup. Inspect module graphs and compressed sizes for duplicates and unused features.
- Focus or dismissal conflicts → exercise nested and legacy panels in Cypress, including disabled Escape and clicks outside both panels.
- Package drift → test both module formats from the tarball, including SSR and declarations.

## Migration Plan

Capture the baseline, build floating, switch Popup and run the consumer checks before release. Leave other components on Portal. Roll back by reverting the Popup migration and its build and dependency changes together, preserving existing consumers.
