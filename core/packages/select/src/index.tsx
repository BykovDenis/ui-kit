import React from 'react';
import ISelect, { IMultiValueSelect, SelectProps } from '../types/iselect';
import SingleValueSelect from './single-value-select';
import MultiValueSelect from './multi-value-select';

export type { default as ISelect, IMultiValueSelect, SelectProps } from '../types/iselect';
export type { default as IOption } from '../types/ioption';

function Select(props: IMultiValueSelect): React.ReactElement;
function Select(props: ISelect): React.ReactElement;
function Select(props: SelectProps): React.ReactElement;
function Select(props: SelectProps) {
  if (props.isMulti === true) return <MultiValueSelect {...props} />;
  return <SingleValueSelect {...props} />;
}

export default Select;
