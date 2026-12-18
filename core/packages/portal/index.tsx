import { useContext, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { PanelContext } from '@dbykov-ui-kit/floating';
import { DEFAULT_POPUP_Z_INDEX } from '../constants';

export const Portal = ({ children }: { children: React.ReactNode }) => {
  const owner = useContext(PanelContext);
  const panel = owner?.panel;
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node || !panel) return;
    panel.portals.add(node);
    return () => {
      panel.portals.delete(node);
    };
  }, [panel]);

  if (typeof document === 'undefined') return null;
  // Keep legacy document coordinates while stacking above the owning Popup.
  return createPortal(
    panel ? (
      <div
        hidden={owner?.hidden}
        ref={root}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', zIndex: DEFAULT_POPUP_Z_INDEX }}
      >
        {children}
      </div>
    ) : (
      children
    ),
    document.body
  );
};
