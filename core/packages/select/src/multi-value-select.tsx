import { highlightOption, nextOptionIndex } from './helpers/option-navigation';
import parseValue from '../../input/src/helpers/parse-value';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Input from '@dbykov-ui-kit/input';
import Label from '@dbykov-ui-kit/label';
import ListItem from '@dbykov-ui-kit/list-item';
import { useTheme } from '@dbykov-ui-kit/styles';
import { DEFAULT_HEIGHT, TEXT_ALIGN_CENTER } from '../../constants';
import ButtonDelete from '../../customs-styled-components/button-delete.styled';
import CrossIcon from '../../icons-components/24x24/cross-icon';
import { ListItemType } from '../../list-item/enums/list-item-type';
import { Portal } from '../../portal';
import IOption from '../types/ioption';
import { IMultiValueSelect } from '../types/iselect';
import calculationPaddingByTextAlign from './helpers/calculation-padding-by-text-align';
import { getElementsExactFiltered, getElementsFiltered, getElementsParsed } from './helpers/options';
import LabelContainer from './label-container.styled';
import SelectContainer from './select-container.styled';
import SelectHeader from './select-header.styled';
import SelectIndicator from './select-indicator.styled';
import SelectListContainer from './select-list-container.styled';

const EMPTY_SELECTION: IOption[] = [];

function reconcileOpenRows(
  available: IOption[],
  selected: IOption[],
  previous?: IOption[],
  retained = new Set<IOption['value']>()
) {
  const options = new Map<IOption['value'], IOption>();
  selected.forEach((option) => options.set(option.value, option));
  const keep = new Set(retained);
  selected.forEach((option) => keep.add(option.value));
  available.forEach((option) => {
    options.set(option.value, option);
    keep.delete(option.value);
  });

  // Preserve the open list's order, including selected rows the data source has dropped.
  const rows: IOption[] = [];
  previous?.forEach((option) => {
    const current = options.get(option.value);
    if (current || keep.has(option.value)) rows.push(current ?? option);
    options.delete(option.value);
  });
  options.forEach((option) => rows.push(option));
  return { rows, retained: keep, available, selected };
}

export default function MultiValueSelect({
  activeElements: selection,
  elements,
  onChange,
  onRemove,
  isMulti,
  isCreatable,
  isScrollingToSelected,
  isNotClearable,
  isNotVisibleIndicator,
  indicatorColor,
  label,
  inputRef,
  ...field
}: IMultiValueSelect) {
  const { id, name, height = DEFAULT_HEIGHT, disabled, readOnly } = field;
  const activeElements = selection ?? EMPTY_SELECTION;
  const theme = useTheme();
  const available = useMemo(() => getElementsParsed(elements, name), [elements, name]);
  const [session, setSession] = useState<ReturnType<typeof reconcileOpenRows> | null>(null);
  const [rawQuery, setRawQuery] = useState('');
  const query = String(parseValue('text', rawQuery, field.regExp, field.mask));
  const [highlight, setHighlight] = useState(-1);
  const localInput = useRef<HTMLInputElement>(null!);
  const input = inputRef ?? localInput;
  const container = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const editable = !disabled && !readOnly;
  const open = editable && session !== null;

  if (session && !editable) setSession(null);
  else if (session && (session.available !== available || session.selected !== activeElements)) {
    setSession(reconcileOpenRows(available, activeElements, session.rows, session.retained));
  }

  const show = () => {
    if (editable && !session) {
      setSession(reconcileOpenRows(available, activeElements));
      setRawQuery('');
      setHighlight(0);
    }
  };
  const close = () => setSession(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!container.current?.contains(target) && !popup.current?.contains(target)) close();
    };
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, [open]);

  const rows = session?.rows ?? [];
  const matches = getElementsFiltered(rows, query);
  const create =
    isCreatable &&
    query !== '' &&
    !getElementsExactFiltered(rows, query).length &&
    !rows.some((option) => option.value === query);
  const choices = create ? [...matches, { label: query, value: query, name }] : matches;
  const selected = new Set(activeElements.map((option) => option.value));
  const optionId = (index: number) => id + '-option-' + index;
  const toggle = (option: IOption) => {
    const next = selected.has(option.value)
      ? activeElements.filter((item) => item.value !== option.value)
      : [...activeElements, option];
    onChange?.(next);
  };
  const keyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!editable) return;
    if (!open && event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
      event.currentTarget.select();
      show();
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      if (!open) show();
      else if (choices[highlight]) toggle(choices[highlight]);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      show();
      if (!open) {
        setHighlight(0);
        return;
      }
      const count = choices.length;
      if (!count) return;
      const initial = event.key === 'ArrowDown' ? 0 : count - 1;
      highlightOption(nextOptionIndex(event.key, highlight, count, initial), setHighlight, optionId);
    }
  };
  const count = activeElements.length;
  const summary = count > 1 ? 'Выбрано: ' + count : (activeElements[0]?.label ?? '');
  const clearable = editable && !isNotClearable && count > 0;
  const textAlign = field.textAlign ?? theme.components?.Select?.textAlign ?? TEXT_ALIGN_CENTER;
  const background = field.backgroundColor ?? theme.mainBackgroundColor;
  const rect = open ? input.current?.getBoundingClientRect() : null;

  return (
    <SelectContainer
      ref={container}
      data-test={id}
      width={field.width}
      height={height}
      margin={field.margin}
      onKeyDown={(event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault();
          input.current?.focus();
          close();
        }
      }}
      onPasteCapture={() => {
        if (!open && editable) input.current?.select();
      }}
      onBlur={(event: React.FocusEvent<HTMLDivElement>) => {
        if (!container.current?.contains(event.relatedTarget) && !popup.current?.contains(event.relatedTarget)) close();
      }}
    >
      <SelectHeader height={height}>
        {label && (
          <LabelContainer backgroundColor={background} isExistValue={open || count > 0}>
            <Label htmlFor={id} isFocus={open} disabled={disabled} readOnly={readOnly} fontSize={field.fontSize}>
              {label}
            </Label>
          </LabelContainer>
        )}
        {!isNotVisibleIndicator && (
          <SelectIndicator
            backgroundColor={count ? (indicatorColor ?? theme.palette.primary.main) : theme.palette.secondary.main}
          />
        )}
        {clearable && (
          <ButtonDelete
            type="button"
            aria-label="Очистить выбор"
            title="Очистить выбор"
            style={{ position: 'absolute', top: '50%', right: 0, transform: 'translateY(-50%)', zIndex: 1 }}
            onMouseDown={(event: React.MouseEvent) => event.preventDefault()}
            focusColor={theme.palette.primary.main}
            onClick={() => {
              onRemove?.(name, null);
              onChange?.([]);
              close();
            }}
          >
            <CrossIcon className="delete-icon" color={theme.palette.baseFontColor} />
          </ButtonDelete>
        )}
        <Input
          {...field}
          regExp={open ? field.regExp : undefined}
          mask={open ? field.mask : undefined}
          type="text"
          inputRef={input}
          height={height}
          textAlign={textAlign}
          padding={calculationPaddingByTextAlign(textAlign, isNotVisibleIndicator, !clearable)}
          isNotClearable
          role="combobox"
          aria-controls={id + '-list'}
          aria-expanded={open}
          aria-autocomplete="list"
          aria-activedescendant={open && choices[highlight] ? optionId(highlight) : undefined}
          value={open ? rawQuery : summary}
          onClick={show}
          onFocus={show}
          onKeyDown={keyDown}
          onInput={(event) => {
            show();
            setRawQuery(event.target.value);
            setHighlight(0);
          }}
        />
      </SelectHeader>
      {open && rect && (
        <Portal>
          <SelectListContainer
            ref={popup}
            role="listbox"
            id={id + '-list'}
            aria-multiselectable="true"
            aria-label={typeof label === 'string' ? label : (field['aria-label'] ?? name)}
            top={rect.bottom + window.scrollY}
            left={rect.left + window.scrollX}
            width={rect.width}
            backgroundColor={background}
            outlinedColor={theme.palette.primary.moreLighter}
            onMouseDown={(event: React.MouseEvent) => event.preventDefault()}
          >
            {choices.map((option, index) => {
              const creating = create && index === matches.length;
              const checked = !creating && selected.has(option.value);
              return (
                <ListItem
                  type={ListItemType.Button}
                  key={creating ? 'create' : typeof option.value + ':' + option.value}
                  id={optionId(index)}
                  role="option"
                  aria-selected={checked}
                  tabIndex={-1}
                  height={height}
                  fontSize={field.fontSize}
                  textAlign={textAlign}
                  backgroundColor={index === highlight ? theme.palette.primary.lighter : background}
                  onMouseMove={() => setHighlight(index)}
                  onClick={(event) => {
                    event.preventDefault();
                    setHighlight(index);
                    toggle(option);
                  }}
                >
                  {checked && <span aria-hidden="true">✓ </span>}
                  {creating ? 'Create new ' + query : option.label}
                </ListItem>
              );
            })}
          </SelectListContainer>
        </Portal>
      )}
    </SelectContainer>
  );
}
