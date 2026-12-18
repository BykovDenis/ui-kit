# portal Specification

## Purpose

Keep non-modal Popup content aligned with its anchor and make focus and dismissal predictable across nested panels.

## Requirements

### Requirement: Controlled visibility
Popup SHALL render content only while `isOpen` is true. A close request SHALL leave the decision to the owner.

#### Scenario: Owner declines a request
- **WHEN** the owner keeps `isOpen` true after Escape and rerenders
- **THEN** the same content remains mounted with its input state intact
- **WHEN** the owner sets `isOpen` to false
- **THEN** the content disappears and further Escape presses issue no requests

### Requirement: Anchor and size
Popup SHALL use the element supplied by `anchorRef` or the existing parent-based anchor when the prop is omitted. Width SHALL default to the anchor width, subject to available space.

#### Scenario: Existing caller
- **WHEN** a Popup opens without new props and there is sufficient room
- **THEN** it aligns below the parent at its start edge with the existing gap and parent width

#### Scenario: Separate anchor
- **WHEN** a Popup references a button elsewhere on the page
- **THEN** it follows the button and matches its width unless an explicit width is supplied

#### Scenario: Existing overrides
- **WHEN** width is 320 and zIndex is 1234 with sufficient room
- **THEN** the panel is 320 pixels wide and uses stacking level 1234

### Requirement: Adaptive placement
Popup SHALL support top, bottom, left and right placements, each centered or aligned with start or end. It SHALL prefer `bottom-start` by default, honor a pixel `offset`, and adapt to available space.

#### Scenario: Preferred position fits
- **WHEN** placement is right-end and offset is 8 with enough space
- **THEN** the panel appears eight pixels to the right with bottom edges aligned

#### Scenario: Obstructed edges
- **WHEN** space below is insufficient and space above is sufficient
- **THEN** the panel opens above and shifts sideways if needed to remain visible

#### Scenario: Oversized content
- **WHEN** neither side fits the full content
- **THEN** the panel fits the available bounds and the user can scroll inside to reach the remaining content

### Requirement: Live alignment
An open Popup SHALL track scrolling and changes to the viewport, anchor and panel size. It SHALL hide while its anchor is fully clipped and reappear without a close request when the anchor returns.

#### Scenario: Scroll away and back
- **WHEN** a nested container scrolls the anchor out of view
- **THEN** the panel becomes invisible and cannot intercept clicks or keyboard focus
- **WHEN** the anchor returns while isOpen remains true
- **THEN** the panel reappears aligned with the anchor and retains its content state

#### Scenario: Resize
- **WHEN** the viewport, anchor or panel changes size while open
- **THEN** the position and available bounds update without reopening

### Requirement: Non-modal focus
Popup SHALL expose a dialog role and preserve accessible naming via aria-label or aria-labelledby. It SHALL default to focusing the panel on open and allow interaction with the page.

#### Scenario: Keyboard opening and closing
- **WHEN** the owner opens a labelled Popup from a focused button
- **THEN** the named panel receives focus and Tab can leave it
- **WHEN** the owner closes it while focus is inside and the opener remains available
- **THEN** focus returns to the opener

#### Scenario: Preserve input focus
- **WHEN** an input opens a Popup with autoFocus false
- **THEN** the input retains focus and accepts typing

### Requirement: Close callbacks
Popup SHALL call `onCloseRequest(reason)` once per enabled dismissal when provided, otherwise call `onClose()` without arguments if supplied. The public `PopupCloseReason` values SHALL be `escape` and `outside-click`.

#### Scenario: Default behavior
- **WHEN** only onClose is provided and the user clicks outside
- **THEN** no callback fires
- **WHEN** the user presses Escape
- **THEN** onClose fires once with zero arguments

#### Scenario: Callback priority
- **WHEN** both handlers are supplied and closeOnOutsideClick is true
- **THEN** an outside click calls only onCloseRequest with outside-click
- **AND** an Escape press while still open calls only onCloseRequest with escape

### Requirement: Nested dismissal
Escape SHALL target only the innermost active Popup. Each Popup SHALL treat its descendants as inside for outside clicks.

#### Scenario: One layer per key press
- **WHEN** Escape is pressed with a child open
- **THEN** only the child receives a close request
- **WHEN** the owner closes the child and Escape is pressed again
- **THEN** the parent receives the request

#### Scenario: Disabled Escape
- **WHEN** the active child has closeOnEscape false and Escape is pressed
- **THEN** neither panel receives a close request

#### Scenario: Both panels opt into outside clicks
- **WHEN** the user clicks inside the child
- **THEN** neither panel receives a request
- **WHEN** the user clicks in the parent outside the child
- **THEN** only the child receives a request
- **WHEN** both are open and the user clicks outside both
- **THEN** each receives exactly one request

### Requirement: Existing portalled controls
Popup SHALL recognize interactions with its own Select, MultiSelect and Datepicker panels as inside even when rendered elsewhere on the page.

#### Scenario: Choose an option or date
- **WHEN** outside dismissal is enabled and the user selects an item or date in a descendant control
- **THEN** the control performs its usual action without dismissing Popup

#### Scenario: Escape in a multi-value Select
- **WHEN** the user presses Escape in an open multi-value Select inside Popup
- **THEN** the list closes, selection is preserved, focus stays on the combobox and Popup remains open

#### Scenario: Escape in a legacy panel
- **WHEN** Escape is pressed with a single-value Select, MultiSelect or Datepicker open inside Popup
- **THEN** only the control's list or calendar closes
- **AND** the next unhandled Escape can reach Popup

### Requirement: Independent panels
Independent panels SHALL be able to remain open together. Only the most recently opened or interacted-with branch SHALL handle unconsumed Escape, subject to nested dismissal rules.

#### Scenario: Switch branches
- **WHEN** A and B are open with outside dismissal disabled and the user interacts with A before pressing Escape
- **THEN** only A receives a request

#### Scenario: Cancel editing
- **WHEN** an editor prevents the default Escape action to cancel an edit
- **THEN** neither that key event nor its matching release dismisses a Popup

### Requirement: Outside interactions
With outside dismissal enabled, Popup SHALL require a completed outside click. Its anchor and descendants SHALL count as inside.

#### Scenario: Toggle button
- **WHEN** the user clicks the anchor to toggle visibility
- **THEN** Popup issues no additional outside request

#### Scenario: Cross a boundary
- **WHEN** a pointer gesture starts inside and ends outside, starts outside and ends inside, or is cancelled
- **THEN** Popup issues no outside request

#### Scenario: Leave by keyboard
- **WHEN** Tab moves focus outside
- **THEN** Popup stays open without a close request and subsequent closure preserves external focus

### Requirement: Editing continuity
Popup SHALL preserve mounted content across repositioning and temporary anchor loss. Closing via isOpen SHALL unmount it.

#### Scenario: Flip while editing
- **WHEN** a focused input moves with a repositioned panel
- **THEN** its value, focus and caret remain unchanged

#### Scenario: Anchor disappears while editing
- **WHEN** the anchor is removed or becomes fully clipped
- **THEN** the panel hides without a close request and releases internal focus without scrolling
- **WHEN** the anchor returns or anchorRef refers to a replacement
- **THEN** the panel resumes at the current anchor with child state intact and without taking focus

#### Scenario: Close and reopen
- **WHEN** the owner closes and later reopens Popup
- **THEN** its children mount afresh

### Requirement: Theme defaults
Popup SHALL resolve placement, offset, closeOnEscape and closeOnOutsideClick independently from explicit props, then theme.components.Popup, then built-in defaults.

#### Scenario: Falsy overrides
- **WHEN** the theme sets top placement, offset 8 and outside dismissal enabled and the caller passes offset 0 and closeOnOutsideClick false
- **THEN** Popup prefers top with no gap, ignores outside clicks and still handles Escape by default

### Requirement: Resource lifecycle
Closed panels SHALL perform no positioning work. StrictMode SHALL preserve single-gesture behavior and stable focus.

#### Scenario: Repeated mounts
- **WHEN** multiple closed panels mount under StrictMode and one opens
- **THEN** only the open panel measures and observes its position without duplicate focus transitions
- **WHEN** Escape closes it
- **THEN** one callback fires and no panel continues positioning
