import { forwardRef, ForwardRefExoticComponent, RefAttributes, useEffect, useRef, useState } from 'react';

import { DEFAULT_HEIGHT, DELAY_DEBOUNCE, FONT_WEIGHT_REGULAR, TEXT_ALIGN_RIGHT, TYPE_TEXT } from '../../constants';
import ITheme from '../../styles/types/itheme';
import IInput from '../types/iinput';
import CrossIcon from '../../icons-components/24x24/cross-icon';
import InputStyled from './input.styled';
import InputContainer from './input-container.styled';
import InputElementContainer from './input-element-container.styled';
import InputUnderline from './input-underline.styled';
import TextMessage from './text-message.styled';
import isNotEmptyString from '../../helpers/is-not-empty-string';
import parseValue from './helpers/parse-value';
import ButtonDelete from '../../customs-styled-components/button-delete.styled';
import calculationPaddingByTextAlign from './helpers/calculation-padding-by-text-align';
import FormControl from '@dbykov-ui-kit/form-control';
import { useDebouncedCallback } from 'use-debounce';
import { useTheme } from '@dbykov-ui-kit/styles';

const Input: ForwardRefExoticComponent<IInput & RefAttributes<HTMLInputElement>> = forwardRef<HTMLInputElement, IInput>(
  (props, ref) => {
    const [inputValue, setInputValue] = useState(isNotEmptyString(props.value?.toString()) ? props.value : '');
    // derived, not state: the useState copy froze the first value, but Select
    // passes this prop dynamically (it depends on the filtered list length)
    const isNotRunDebounce: boolean = props?.isNotRunDebounce !== undefined ? props.isNotRunDebounce : false;
    const [isFocus, setIsFocus] = useState(false);
    const [showGroupedValue, setShowGroupedValue] = useState(false);
    const [isChanging, setIsChanging] = useState(false);
    const inputRef: any = useRef() as React.MutableRefObject<HTMLInputElement>;

    const theme: ITheme = useTheme();

    const commitEdit = (evt: React.ChangeEvent<HTMLInputElement>, value: string) => {
      const element: HTMLInputElement = evt.target;
      if (isNotEmptyString(value)) {
        let valueParsed = parseValue(props.type, value, props.regExp, props.mask);
        if (props.type === 'number') {
          if (props?.min !== undefined && props?.min !== null) {
            if (Number(valueParsed) < props?.min) {
              valueParsed = props?.min?.toString();
            }
          }
          if (props?.max !== undefined && props?.max !== null) {
            if (Number(valueParsed) > props?.max) {
              valueParsed = props?.max?.toString();
            }
          }
        }
        if (element.value !== String(valueParsed)) {
          element.value = String(valueParsed);
          setInputValue(valueParsed);
        }
        if (props?.onChange) {
          props.onChange(evt, props.name, valueParsed);
        }
      } else {
        if (props?.onChange) {
          props.onChange(evt, props.name, value);
        }
      }
      setIsChanging(false);
    };

    const onInputChangeDebounced = useDebouncedCallback(
      commitEdit, props.delayDebounce ?? theme.components?.Input?.delayDebounce ?? DELAY_DEBOUNCE
    );

    useEffect(() => {
      onInputChangeDebounced.cancel();
      setIsChanging(false);
      let valueParsed: number | string = parseValue(props.type, props.value, props.regExp, props.mask);
      if (props.type === 'number') {
        if (props?.min !== undefined && props?.min !== null) {
          if (Number(valueParsed) < props?.min) {
            valueParsed = props?.min?.toString();
          }
        }
        if (props?.max !== undefined && props?.max !== null) {
          if (Number(valueParsed) > props?.max) {
            valueParsed = props?.max?.toString();
          }
        }
      }
      if (valueParsed !== inputValue) {
        setInputValue(valueParsed);
      }
    }, [props.value]);

    useEffect(() => {
      if (props.getIsChangingState) {
        props.getIsChangingState(isChanging);
      }
    }, [isChanging]);

    const onInputChange = (evt: React.ChangeEvent<HTMLInputElement>) => {
      const element = evt.target;
      const value = element.value;
      const valueParsed: string | number = parseValue(props.type, value, props.regExp, props.mask);
      setInputValue(valueParsed);
      setIsChanging(true);
      props.onInput?.(evt);
      if (isNotRunDebounce) {
        onInputChangeDebounced.cancel();
        commitEdit(evt, element.value);
      } else {
        onInputChangeDebounced(evt, element.value);
      }
    };

    const onInputDelete = (evt: React.MouseEvent<HTMLButtonElement>) => {
      onInputChangeDebounced.cancel();
      setInputValue('');
      setIsChanging(false);
      if (props?.onRemove) {
        props.onRemove(props?.name, '', evt);
      }
    };

    const onInputFocus = (evt?: any) => {
      setIsFocus(true);
      setShowGroupedValue(false);
      if (props?.onFocus) {
        props?.onFocus(evt);
      }
    };

    const onInputBlur = (evt: any) => {
      setIsFocus(false);
      setShowGroupedValue(true);
      if (props?.onBlur) {
        props.onBlur(evt);
      }
    };

    const backgroundColor: string = props.disabled ? theme.inactiveBackgroundColor : theme?.mainBackgroundColor;

    const hoverBackgroundColor: string = props.disabled
      ? theme.inactiveBackgroundColor
      : props?.error
      ? theme?.palette?.secondary?.lighter
      : theme?.mainBackgroundColor;
    const hoverColor: string = props.disabled
      ? theme.inactiveColor
      : props?.error
      ? theme?.palette?.secondary?.main
      : theme?.palette.baseFontColor;
    const hoverBorderColor: string = props?.error ? theme?.palette?.secondary?.main : theme?.mainOutlinedHoverColor;

    const color: string = props?.error
      ? theme?.palette?.secondary?.main
      : isFocus && !props?.readOnly
      ? theme?.palette?.primary?.main
      : theme?.palette?.baseFontColor;

    const focusColor: string = props?.error ? theme?.palette?.secondary?.main : theme.palette.primary.main;

    const ReactInput: React.FunctionComponent = (props: any) => <input {...props} />;

    const rawValue = inputValue ?? '';
    let value = rawValue;
    if (props.isSeparateNumberFormat && rawValue !== '' && (isFocus || showGroupedValue)) {
      const digits = String(rawValue).replaceAll('\u00a0', '');
      value = isFocus ? digits : parseFloat(digits).toLocaleString('ru-RU').replace(',', '.');
    }
    const borderColor: string = props?.error
      ? theme?.palette?.secondary?.lighter
      : props?.borderColor || theme?.mainOutlinedColor;
    const inputColor: string = props.disabled
      ? theme.inactiveColor
      : props?.error
      ? theme?.palette?.secondary?.main
      : props?.color || color;
    const underlineColor: string = props.disabled
      ? theme.mainOutlinedColor
      : props?.error
      ? theme?.palette?.secondary?.main
      : props?.borderColor || theme?.mainOutlinedColor;

    const paddingCalculated = calculationPaddingByTextAlign(props.textAlign, props.isNotClearable);

    const refCombined = props?.inputRef || ref || inputRef;

    // custom callbacks are not DOM attributes: keep them out of the spread,
    // is-prop-valid lets any on* prop through to the element
    const { onRemove: _onRemove, ...restProps } = props;

    return (
      <InputContainer height={props?.height} width={props?.width}>
        <InputElementContainer backgroundColor={backgroundColor}>
          <InputStyled
            {...restProps}
            value={value}
            height={props.height || DEFAULT_HEIGHT}
            color={props.isFocused ? props.focusColor || focusColor : inputColor}
            hoverColor={props.isFocused ? props.focusColor || focusColor : props?.hoverColor || hoverColor}
            focusColor={props.focusColor || focusColor}
            disabledBackgroundColor={theme?.mainGrayColor}
            hoverBorderColor={props?.hoverColor || hoverBorderColor}
            hoverBackgroundColor={hoverBackgroundColor}
            disabledColor={theme?.palette.baseFontColorOpacity05}
            backgroundColor={props.backgroundColor ?? backgroundColor}
            fontSize={props?.fontSize ?? theme?.baseFontSize}
            fontFamily={theme?.fontFamily}
            textAlign={props?.textAlign || TEXT_ALIGN_RIGHT}
            onChange={onInputChange}
            onFocus={onInputFocus}
            onBlur={onInputBlur}
            borderColor={props?.isFocused ? props.focusColor || focusColor : borderColor}
            inputComponent={ReactInput}
            type={props?.type || TYPE_TEXT}
            fontWeight={props?.fontWeight ?? FONT_WEIGHT_REGULAR}
            data-focused={isFocus}
            data-error={!!props.error}
            ref={refCombined}
            autoComplete="off"
            padding={props?.padding || paddingCalculated}
            disabled={props.disabled}
            readOnly={props.readOnly}
          />
          {props?.variant !== TYPE_TEXT && (
            <InputUnderline
              name={props?.name}
              className="underline"
              variant={props?.variant}
              color={underlineColor}
              hoverColor={hoverBackgroundColor}
              disabled={props?.disabled}
              width={props.width}
            />
          )}
          {!props?.readOnly && !props.isNotClearable && isNotEmptyString(inputValue as string) && !props?.disabled ? (
            <FormControl position="absolute" top="50%" transform="translateY(-50%)" right={0} width={20} height={20}>
              <ButtonDelete
                data-test="btn-delete-value"
                onClick={onInputDelete}
                className="delete-button"
                hoverColor={hoverColor}
                focusColor={focusColor}
                disabled={props?.disabled}
                type="button"
              >
                <CrossIcon color={inputColor} className="delete-icon" />
              </ButtonDelete>
            </FormControl>
          ) : null}
        </InputElementContainer>
        {props?.textMessage ? (
          <TextMessage
            data-test-id={`${props.id}-text-message`}
            className="text-message"
            fontSize={props?.fontSize ?? theme?.baseFontSize}
            fontFamily={theme?.fontFamily}
            color={inputColor}
          >
            {props.textMessage}
          </TextMessage>
        ) : null}
      </InputContainer>
    );
  }
);

export default Input;
