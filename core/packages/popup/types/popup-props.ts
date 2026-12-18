import type CSS from 'csstype';
import type { PopupSettings } from '../../types/popup-settings';

export type PopupCloseReason = 'escape' | 'outside-click';

type PopupProps = React.AriaAttributes &
  PopupSettings & {
    children?: React.ReactNode;
    isOpen: boolean;
    anchorRef?: React.RefObject<HTMLElement | null>;
    autoFocus?: boolean;
    /** Fallback when onCloseRequest is omitted. */
    onClose?: () => void;
    onCloseRequest?: (reason: PopupCloseReason) => void;
    width?: CSS.Property.Width | number;
    zIndex?: CSS.Property.ZIndex;
  };

export default PopupProps;
