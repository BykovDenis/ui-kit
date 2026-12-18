# UI Kit

These terms describe how floating content relates to the rest of the interface.

## Language

**Popup**:
A non-modal panel positioned relative to an **Anchor**. The rest of the page remains interactive while the panel is open.

**Anchor**:
The element or area that a **Popup** aligns with. A control that opens the **Popup** can also serve as its **Anchor**.

**Placement**:
The preferred side and alignment of a **Popup** relative to its **Anchor**. The visible position may differ when space is limited.

**Offset**:
The requested gap between a **Popup** and its **Anchor** on the chosen side.

**Close request**:
A request to the owner of a **Popup** to close it after Escape or an outside click. The owner decides whether the **Popup** stays open.

**Nested Popup**:
A **Popup** opened from within another **Popup** and belonging to it for the purpose of handling dismissal.

**Dialog**:
A modal window that restricts interaction to its contents until it closes.
