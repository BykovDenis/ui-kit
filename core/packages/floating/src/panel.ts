import { createContext, useContext, useLayoutEffect, useMemo, useRef } from 'react';

interface Panel {
  parent?: Panel;
  portals: Set<HTMLElement>;
  element: HTMLElement | null;
  getAnchor: () => HTMLElement | null;
  hidden: boolean;
  escape: () => void;
  outside?: () => void;
}

export const PanelContext = createContext<{ panel: Panel; hidden: boolean } | null>(null);

// Independent FloatingTrees share a keyboard only within the same document.
const stacks = new WeakMap<Document, { stack: Panel[]; dispose: () => void }>();

function isDescendant(item: Panel, ancestor: Panel) {
  for (let p = item.parent; p; p = p.parent) if (p === ancestor) return true;
  return false;
}

function activate(stack: Panel[], panel: Panel) {
  // A child can mount before its parent or survive the parent losing its anchor.
  const children = stack.filter((item) => isDescendant(item, panel));
  const others = stack.filter((item) => item !== panel && !children.includes(item));
  stack.splice(0, stack.length, ...others, panel, ...children);
}

function register(doc: Document, stack: Panel[]) {
  let pressed: KeyboardEvent | undefined;
  let owner: Panel | undefined;

  const activePanel = () =>
    stack
      .slice()
      .reverse()
      .find((panel) => !panel.hidden);
  const down = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.repeat) return;
    pressed = event;
    const active = activePanel();
    owner = active?.portals.size ? undefined : active;
  };
  const up = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    const active = activePanel();
    const consumed = event.defaultPrevented || pressed?.defaultPrevented || (pressed && owner !== active);
    pressed = undefined;
    owner = undefined;
    if (!consumed && active && !active.portals.size) active.escape();
  };

  // A portal is inside its owning branch even though its DOM root is under body.
  function owners(event: Event) {
    const path = event.composedPath();
    const inside = new Set<Panel>();
    for (const panel of stack) {
      if (panel.hidden) continue;
      const anchor = panel.getAnchor();
      if (
        (anchor && path.includes(anchor)) ||
        (panel.element && path.includes(panel.element)) ||
        path.some((node) => panel.portals.has(node as HTMLElement))
      ) {
        for (let p: Panel | undefined = panel; p; p = p.parent) inside.add(p);
      }
    }
    return inside;
  }

  let ignoreClick = new Set<Panel>();
  const interact = (event: Event) => {
    const inside = owners(event);
    const active = stack
      .slice()
      .reverse()
      .find((item) => inside.has(item));
    if (active) activate(stack, active);
    if (event.type !== 'focusin') ignoreClick = inside;
  };
  const end = (event: Event) => {
    owners(event).forEach((panel) => ignoreClick.add(panel));
  };
  const cancel = () => {
    ignoreClick = new Set(stack);
  };
  const click = (event: MouseEvent) => {
    const inside = owners(event);
    // Keyboard and assistive-technology clicks do not complete pointer gestures.
    const skipped = event.detail === 0 ? new Set<Panel>() : ignoreClick;
    ignoreClick = new Set();
    for (const panel of stack.slice().reverse()) {
      if (!panel.hidden && !inside.has(panel) && !skipped.has(panel)) panel.outside?.();
    }
  };

  function listen<K extends keyof DocumentEventMap>(
    type: K,
    handler: (event: DocumentEventMap[K]) => void,
    capture = true
  ) {
    doc.addEventListener(type, handler, capture);
    return () => doc.removeEventListener(type, handler, capture);
  }
  const cleanup = [
    listen('keydown', down),
    listen('keyup', up, false),
    listen('focusin', interact),
    listen('pointerdown', interact),
    listen('mousedown', interact),
    listen('pointerup', end),
    listen('mouseup', end),
    listen('pointercancel', cancel),
    listen('click', click),
  ];
  return () => {
    cleanup.forEach((remove) => remove());
    stacks.delete(doc);
  };
}

export function usePanel(
  element: HTMLElement | null,
  getAnchor: Panel['getAnchor'],
  clipped: boolean,
  escape: () => void,
  outside?: () => void
) {
  const parent = useContext(PanelContext);
  const hidden = clipped || !!parent?.hidden;
  const panel = useRef<Panel>({
    parent: parent?.panel,
    portals: new Set(),
    element,
    getAnchor,
    hidden,
    escape,
    outside,
  }).current;
  useLayoutEffect(() => {
    Object.assign(panel, { element, getAnchor, hidden, escape, outside });
  });

  useLayoutEffect(() => {
    // Keep the position in the stack across temporary anchor loss.
    if (!element) return;
    const doc = element.ownerDocument;
    const stack = stacks.get(doc)?.stack || [];
    if (!stack.length) stacks.set(doc, { stack, dispose: register(doc, stack) });
    activate(stack, panel);
    return () => {
      stack.splice(stack.indexOf(panel), 1);
      if (!stack.length) stacks.get(doc)?.dispose();
    };
  }, [element, panel]);

  return useMemo(() => ({ panel, hidden }), [panel, hidden]);
}
