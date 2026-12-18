type Side = 'top' | 'right' | 'bottom' | 'left';
export type PopupPlacement = Side | `${Side}-${'start' | 'end'}`;

export interface PopupSettings {
  placement?: PopupPlacement;
  offset?: number;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
}
