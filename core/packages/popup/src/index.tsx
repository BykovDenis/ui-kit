import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingNode,
  FloatingPortal,
  FloatingTree,
  hide,
  offset,
  PanelContext,
  shift,
  size,
  useFloating,
  useFloatingNodeId,
  useFloatingParentNodeId,
  usePanel,
} from '@dbykov-ui-kit/floating';
import { useTheme } from '@dbykov-ui-kit/styles';
import { DEFAULT_POPUP_Z_INDEX } from '../../constants';
import getMeasureValue from '../../helpers/get-measure-value';
import type PopupProps from '../types/popup-props';
import type { PopupCloseReason } from '../types/popup-props';
import styles from './styles.module.css';

export type { PopupProps };
export type { PopupPlacement } from '../../types/popup-settings';
export type { PopupCloseReason } from '../types/popup-props';

function OpenPopup(props: PopupProps) {
  const theme = useTheme();
  const defaults = theme.components?.Popup;
  const marker = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const { anchorRef, width, autoFocus = true } = props;
  const nodeId = useFloatingNodeId();

  const syncAnchor = useCallback(() => {
    const node = (anchorRef ?? marker).current;
    const next = node?.isConnected ? node : null;
    if (anchor !== next) setAnchor(next);
  }, [anchorRef, anchor]);

  useLayoutEffect(() => syncAnchor());

  // A sibling can replace a node or transfer a ref without rendering Popup.
  useEffect(() => {
    if (!anchorRef) return;
    const observer = new MutationObserver(syncAnchor);
    observer.observe(document.body, { childList: true, subtree: true });
    const afterInteraction = () => queueMicrotask(syncAnchor);
    document.addEventListener('click', afterInteraction);
    document.addEventListener('keyup', afterInteraction);
    return () => {
      observer.disconnect();
      document.removeEventListener('click', afterInteraction);
      document.removeEventListener('keyup', afterInteraction);
    };
  }, [anchorRef, syncAnchor]);

  const request = (reason: PopupCloseReason) => {
    if (props.onCloseRequest) props.onCloseRequest(reason);
    else props.onClose?.();
  };

  const { context, refs, elements, floatingStyles, middlewareData } = useFloating({
    nodeId,
    open: true,
    elements: { reference: anchor },
    placement: props.placement ?? defaults?.placement ?? 'bottom-start',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(props.offset ?? defaults?.offset ?? 2),
      flip(),
      shift(),
      size(
        {
          apply({ availableWidth, availableHeight, elements, rects }) {
            Object.assign(elements.floating.style, {
              width: getMeasureValue(width ?? rects.reference.width),
              maxWidth: Math.max(0, availableWidth) + 'px',
              maxHeight: Math.max(0, availableHeight) + 'px',
            });
          },
        },
        [width]
      ),
      hide(),
    ],
  });
  const { position, top, left, transform, willChange } = floatingStyles;
  const { floating } = elements;
  const container = marker.current?.offsetParent || marker.current?.parentElement;
  const implicitAnchor =
    container instanceof HTMLElement && container !== document.body && container.getAttribute('role') !== 'dialog'
      ? container
      : anchor;
  const clipped =
    !anchor ||
    (!!middlewareData.hide?.referenceHidden && anchor.ownerDocument.documentElement.getClientRects().length > 0);
  const owner = usePanel(
    floating,
    () => (anchorRef ? anchorRef.current : implicitAnchor),
    clipped,
    () => {
      if (props.closeOnEscape ?? defaults?.closeOnEscape ?? true) request('escape');
    },
    (props.closeOnOutsideClick ?? defaults?.closeOnOutsideClick) ? () => request('outside-click') : undefined
  );
  const { hidden } = owner;
  const opener = useRef<HTMLElement | null>(null);
  const opened = useRef(false);
  useEffect(() => {
    if (!floating) return;
    const active = floating.ownerDocument.activeElement;
    if (hidden) {
      if (active instanceof HTMLElement && floating.contains(active)) active.blur();
    } else if (!opened.current) {
      opened.current = true;
      opener.current = active instanceof HTMLElement ? active : null;
      if (autoFocus) floating.focus({ preventScroll: true });
    }
  }, [floating, hidden, autoFocus]);

  return (
    <FloatingNode id={nodeId}>
      {!anchorRef && <div ref={marker} className={styles.anchor} />}
      <FloatingPortal>
        <FloatingFocusManager
          context={context}
          modal={false}
          closeOnFocusOut={false}
          initialFocus={-1}
          returnFocus={opener}
        >
          <div
            className={styles.popup}
            role="dialog"
            aria-label={props['aria-label']}
            aria-labelledby={props['aria-labelledby']}
            ref={refs.setFloating}
            tabIndex={-1}
            style={{
              position,
              top,
              left,
              transform,
              willChange,
              visibility: hidden ? 'hidden' : undefined,
              width,
              backgroundColor: theme.mainBackgroundColor,
              zIndex: props.zIndex ?? DEFAULT_POPUP_Z_INDEX,
            }}
          >
            <PanelContext.Provider value={owner}>{props.children}</PanelContext.Provider>
          </div>
        </FloatingFocusManager>
      </FloatingPortal>
    </FloatingNode>
  );
}

const Popup: React.FunctionComponent<PopupProps> = (props) => {
  const parentId = useFloatingParentNodeId();
  if (!props.isOpen || typeof document === 'undefined') return null;
  const content = <OpenPopup {...props} />;
  return parentId == null ? <FloatingTree>{content}</FloatingTree> : content;
};

export default Popup;
