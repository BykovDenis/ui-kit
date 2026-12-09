import type { ReactElement } from 'react';
import type ISelect from '../types/iselect';
import type { IMultiValueSelect, SelectProps } from '../types/iselect';

declare function Select(props: IMultiValueSelect): ReactElement;
declare function Select(props: ISelect): ReactElement;
declare function Select(props: SelectProps): ReactElement;

export type { ISelect, IMultiValueSelect, SelectProps };
export type { default as IOption } from '../types/ioption';
export default Select;
