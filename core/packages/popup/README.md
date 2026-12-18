# Popup

Use Popup for a non-modal panel. The owner controls visibility and decides whether to accept a close request.

```tsx
import { useRef, useState } from 'react';
import Popup from '@dbykov-ui-kit/core/popup';

function Actions() {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button ref={anchor} onClick={() => setOpen(value => !value)}>Actions</button>
      <Popup isOpen={open} anchorRef={anchor} aria-label="Actions" width={200}
        closeOnOutsideClick onCloseRequest={() => setOpen(false)}>
        <button onClick={() => setOpen(false)}>Done</button>
      </Popup>
    </>
  );
}
```

Without `anchorRef`, place Popup inside a positioned container. It matches the anchor width unless you pass `width`. Give the panel an accessible name with `aria-label` or `aria-labelledby`.

When switching between mounted anchors programmatically, update React state in the component that renders Popup. A silent write to `ref.current` alone does not trigger a render. Popup checks the ref on render, when nodes are added or removed, and after clicks and key releases. It does not poll every frame.

| Option | Default | Behavior |
| --- | --- | --- |
| placement | bottom-start | top, bottom, left or right, optionally followed by -start or -end |
| offset | 2 | Gap in pixels |
| closeOnEscape | true | The innermost active panel handles unconsumed Escape |
| closeOnOutsideClick | false | A completed click outside both the anchor and panel requests dismissal |
| autoFocus | true | Move focus into the panel on opening. Tab can leave without closing it |
| zIndex | 2147483647 | Panel stacking level |

Set the first four defaults in `theme.components.Popup`. Explicit props take priority, including zero and false.
Import `PopupPlacement`, `PopupCloseReason` and `PopupProps` from the Popup entry point.
`onCloseRequest` receives `escape` or `outside-click`. If omitted, `onClose()` receives no arguments.

The panel can flip, shift and scroll to fit. It hides while its anchor is clipped or detached and retains edits.
Setting `isOpen` to false unmounts the content. The next opening starts fresh.
