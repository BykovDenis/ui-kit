import React from 'react';

import IInput from '../../input/types/iinput';
import ILabel from '../../label/types/tlabel';
import IOption from './ioption';

interface ISelect extends IInput, ILabel {
  activeElement: string | number | IOption | null;
  baseFontSize?: number;
  children?: any;
  elements?: Array<string> | Array<number> | Array<IOption>;
  error?: boolean;
  fontFamily?: string;
  fontSize?: number;
  height?: number;
  id: string;
  indicatorColor?: string;
  isCreatable?: boolean;
  isExistValue?: boolean;
  label?: string | React.ReactNode;
  name: string;
  onChange?: (option: IOption) => void;
  textAlign?: string;
  variant?: 'contained' | 'text' | 'outlined';
  isMulti?: false;
  isScrollingToSelected?: boolean;
  isNotVisibleIndicator?: boolean;
}

export interface IMultiValueSelect extends Omit<ISelect, 'isMulti' | 'activeElement' | 'onChange'> {
  isMulti: true;
  activeElements: IOption[] | null;
  onChange?: (options: IOption[]) => void;
}

export type SelectProps = ISelect | IMultiValueSelect;

export default ISelect;
