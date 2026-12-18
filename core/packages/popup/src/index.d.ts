import PopupProps from '../types/popup-props';
import type { FunctionComponent } from 'react';

declare const Popup: FunctionComponent<PopupProps>;

export type { PopupProps };
export type { PopupCloseReason } from '../types/popup-props';
export type { PopupPlacement } from '../../types/popup-settings';

export default Popup;
