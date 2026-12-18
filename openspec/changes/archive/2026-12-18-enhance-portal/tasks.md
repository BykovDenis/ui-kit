# Tasks

## 1. Baseline and internal package

- [x] 1.1 Build and pack the current core. Record production consumer sizes with Popup and with only Button, including gzip, Brotli, build settings and module graphs for comparison.
- [x] 1.2 Add the core runtime dependency and update lockfiles. Verify a clean install resolves Floating UI without requiring the consumer to install it separately.
- [x] 1.3 Add the private floating workspace, externalize Floating UI and build before Popup. Run the core build and inspect ESM, CJS and declaration files for correct dependency references. Check that floating has no theme dependency.
- [x] 1.4 Enforce the import boundary with ESLint. Verify a direct import and subpath import fail outside floating and the internal package passes.

## 2. Popup placement

- [x] 2.1 Add UI Kit placement types, anchorRef, offset and the shared default stacking constant. Type-check old callers and all twelve placements and verify invalid placements fail. Verify theme precedence for each setting including false and zero.
- [x] 2.2 Migrate Popup rendering and measurement. Keep existing Jest tests green and add SSR, explicit width, zIndex and retained child state checks. Check fresh child mounts after close and zero positioning work across closed instances.
- [x] 2.3 Implement adaptive sizing, clipping and live updates. Add Cypress cases for default gap, separate anchors, flip, shift, scrolling, resizing, hidden anchors and restored state. Verify cleanup on close and unmount. Verify caret stability on flip, reference replacement and no continuous animation-frame tracking.
- [x] 2.4 Add placement, anchor, automatic positioning and scrolling stories. Verify both themes and compare default alignment with the baseline. Show theme defaults and explicit overrides.

## 3. Interaction and compatibility

- [x] 3.1 Add the dismissal options, PopupCloseReason and onCloseRequest. Verify defaults, callback priority, exact argument counts, latest callback and declined requests in Jest. Repeat under StrictMode and check for duplicate listeners, focus transitions and callbacks.
- [x] 3.2 Integrate non-modal focus and autoFocus. Test accessible names, keyboard focus return, opt-out and Tab leaving the panel in Jest and Cypress. Verify Tab leaves Popup open and clipping releases focus without scrolling or stealing it on return.
- [x] 3.3 Coordinate nested panels. Verify in Cypress that a full Escape gesture dismisses one level, a disabled child blocks propagation and each click region targets exactly the expected panels. Cover independent panels, prevented Escape, anchor clicks, cancelled gestures and text selection across boundaries.
- [x] 3.4 Support legacy portals. Exercise Select, multi-value Select, MultiSelect and Datepicker inside Popup in Cypress. Verify selection, Escape ownership and outside clicks on unrelated content. For each control verify that the first Escape closes only its panel and the next reaches Popup.
- [x] 3.5 Document the Popup API and add nested, outside-click and focus stories. Run Storybook and confirm the examples match the documented defaults.

## 4. Consumer verification

- [x] 4.1 Run core type-check, package validation, full Jest suite without snapshot updates and build-packages. Record results and investigate regressions.
- [x] 4.2 Pack core from core/packages and install the archive in an isolated consumer. Verify ESM and CJS imports, SSR, public declarations free of vendor types and shared floating module identity.
- [x] 4.3 Run Cypress component tests and demo-app E2E against the packed build on port 3030. Confirm existing and new scenarios pass.
- [x] 4.4 Repeat the baseline production builds and record size deltas. Inspect the graphs for one Floating UI dependency set in the Popup build, unused feature elimination and no Floating UI in the Button-only build.

## 5. Review follow-up

- [x] 5.1 Cover initial Escape routing, disabled children, restored branches and inherited visibility in Jest and Cypress. Verify nested Popup and legacy controls hide with their owner.
- [x] 5.2 Track ref transfers between mounted elements and handle implicit and explicit anchor interactions. Verify geometry, activation and click ownership in Cypress.
- [x] 5.3 Route outside clicks independently for each eligible panel. Verify mixed dismissal settings, unrelated portals, cancelled gestures and legacy controls. Consolidate repeated test cases and anchor measurements.
- [x] 5.4 Repeat package, browser and regression checks, record updated bundle deltas and repeat independent standards and spec reviews.

## Verification evidence

### Packed consumer size

Measured on 2026-12-18 from isolated installs of the baseline and updated core tarballs. Each entry re-exports the default component from its public subpath. Both builds use React and React DOM 18.2.0, esbuild 0.28.1, browser ESM, ES2020, production mode, minification and no legal comments. Sizes in bytes include bundled dependencies. Compression uses Node 26.13.0 zlib defaults.

| Entry | Version | Minified | gzip | Brotli | Contributing modules |
| --- | --- | ---: | ---: | ---: | ---: |
| Button | Before and after | 46,064 | 17,850 | 16,085 | 17 |
| Popup | Before | 178,580 | 60,158 | 52,742 | 21 |
| Popup | After | 224,823 | 77,253 | 67,705 | 30 |
| Popup | Increase | 46,243 | 17,095 | 14,963 | 9 |

The Button metafiles match exactly. Popup retains its original modules and adds the following nine ESM modules. Each occurs once.

- UI Kit floating entry
- Floating UI React entry and React utilities
- Floating UI React DOM, DOM and core entries
- Floating UI shared and DOM utilities
- tabbable

A readable production build retains useFloating and FloatingFocusManager. It eliminates useDismiss, useHover, useListNavigation, useTypeahead and FloatingOverlay. The packed consumer also passed the public TypeScript contract, SSR and shared module identity checks for both module formats.

### Integration checks

- The standard core type check, floating import lint and package build passed. The package name validator passed with a temporary link to npm's bundled validate-npm-package-name because core does not declare that development dependency.
- Jest passed 242 tests and 15 existing snapshots without updates. React reported nested buttons in MultiSelect and an invalid stroke-width attribute in WarningPanel.
- All seven Popup stories rendered in Chrome. A separate strict bundler-resolution check of story and Cypress sources reported 12 type errors in Datepicker, Input, List and Select. Compiling those components from a6b0c90 with the same settings and dependencies produced identical diagnostics after path normalization.
- Cypress passed 30 component tests and 118 E2E tests. The temporary demo-app copy used local core and icon tarballs on port 3030. Its Select demo imported the packed Select instead of the repository-relative source path. The repository demo-app was unchanged.
- Floating UI React 0.26.28 supports the existing React peer range. The dependency installed transitively with React 16.14.0. Browser and packed rendering checks used React 18.2.0.

### Review follow-up

- The original regression run reproduced seven failing Cypress cases and one Jest failure. The corrected Popup suite passed all 16 browser cases and 16 Jest tests.
- Independent reviewers checked the standards and the spec again. Follow-up tests cover a ref transfer inside a sibling, Escape after an independent branch reappears and a keyboard click after pointer cancellation. The reviewers verified the fixes and the removal of repeated test setup, anchor reads and event listener cleanup.
