import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import getNewReactThemeContext from '../../styles/src';
import renderer from 'react-test-renderer';
import { v4 as uuidv4 } from 'uuid';
import ISelect from '../types/iselect';
import { Variant } from '../../enums/variant';
import Select from '../src';
import { themes } from '../../styles/src/themes';

jest.mock('uuid', () => ({
  v4: jest.fn(),
}));

const getProps = (overrides: Partial<ISelect> = {}): ISelect => ({
  activeElement: 'List item 1',
  type: 'list-buttons',
  elements: ['List item 1', 'List item 2', 'List item 3', 'List item 4', 'List item 5'],
  variant: Variant.Outlined,
  label: 'Select 1',
  name: 'select-custom',
  id: 'select',
  color: '#ffffff',
  hoverColor: '#ff0000',
  focusColor: '#0000ff',
  borderColor: '#ffffff',
  indicatorColor: '#ffffff',
  isCreatable: true,
  onChange: jest.fn(),
  onRemove: jest.fn(),
  ...overrides,
});

const renderSelect = (props: ISelect) => {
  const ReactThemeContext = getNewReactThemeContext(themes.light);
  return render(
    <ReactThemeContext.Provider value={themes.light}>
      <Select {...props} />
    </ReactThemeContext.Provider>
  );
};

it('Select renders correctly', () => {
  (uuidv4 as jest.Mock).mockReset();
  (uuidv4 as jest.Mock).mockReturnValue('uuid-select-1');

  const ReactThemeContext = getNewReactThemeContext(themes.light);
  const props = getProps();

  const wrapper = renderer.create(
    <ReactThemeContext.Provider value={themes.light}>
      <Select {...props} />
    </ReactThemeContext.Provider>
  );
  expect(wrapper.toJSON()).toMatchSnapshot();
});

it('opens options and emits onChange for selected item', async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  const props = getProps({ id: 'select-behavior', onChange });

  renderSelect(props);

  await user.click(screen.getByRole('combobox'));
  await user.click(screen.getByRole('option', { name: 'List item 3' }));

  await waitFor(() => {
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'select-custom',
        label: 'List item 3',
        value: 'List item 3',
      })
    );
  });
});

it('clears selected value and emits onRemove + onChange(null)', async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  const onRemove = jest.fn();
  const props = getProps({ id: 'select-clear', onChange, onRemove });
  const { container } = renderSelect(props);

  const clearButton = container.querySelector('button[data-test="btn-delete-value"]') as HTMLButtonElement;
  expect(clearButton).toBeInTheDocument();

  await user.click(clearButton);

  expect(onRemove).toHaveBeenCalledWith('select-custom', null);
  expect(onChange).toHaveBeenCalledWith({
    name: 'select-custom',
    label: null,
    value: null,
    index: null,
  });
});

it('closes options list on Escape', async () => {
  const user = userEvent.setup();
  const props = getProps({ id: 'select-escape' });

  renderSelect(props);

  await user.click(screen.getByRole('combobox'));
  const portalList = document.getElementById('select-escape-list-items');
  expect(portalList).toBeInTheDocument();

  fireEvent.keyUp(document, { key: 'Escape', code: 'Escape', keyCode: 27 });
  await waitFor(() => {
    expect(document.getElementById('select-escape-list-items')).not.toBeInTheDocument();
  });
});

it('exposes the APG combobox contract', async () => {
  const user = userEvent.setup();
  const props = getProps({ id: 'select-aria' });

  renderSelect(props);

  const combobox = screen.getByRole('combobox');
  expect(combobox).toHaveAttribute('aria-expanded', 'false');
  expect(combobox).toHaveAttribute('aria-controls', 'select-aria-list');
  expect(combobox).toHaveAttribute('aria-autocomplete', 'list');

  await user.click(combobox);
  expect(combobox).toHaveAttribute('aria-expanded', 'true');

  const listbox = screen.getByRole('listbox');
  expect(listbox).toHaveAttribute('id', 'select-aria-list');
  const options = screen.getAllByRole('option');
  expect(options).toHaveLength(5);
  expect(options[0]).toHaveAttribute('aria-selected', 'true');
});

it('navigates options with arrows and selects with Enter', async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  const props = getProps({ id: 'select-kbd', onChange });

  renderSelect(props);
  const combobox = screen.getByRole('combobox');
  await user.click(combobox);

  // ArrowDown highlights the active element inside the open list
  await user.keyboard('{ArrowDown}');
  expect(combobox).toHaveAttribute('aria-expanded', 'true');
  expect(combobox).toHaveAttribute('aria-activedescendant', 'select-kbd-option-0');

  await user.keyboard('{ArrowDown}{ArrowDown}');
  expect(combobox).toHaveAttribute('aria-activedescendant', 'select-kbd-option-2');

  await user.keyboard('{ArrowUp}');
  expect(combobox).toHaveAttribute('aria-activedescendant', 'select-kbd-option-1');

  await user.keyboard('{End}');
  expect(combobox).toHaveAttribute('aria-activedescendant', 'select-kbd-option-4');
  await user.keyboard('{Home}');
  expect(combobox).toHaveAttribute('aria-activedescendant', 'select-kbd-option-0');

  // wraps around both ends
  await user.keyboard('{ArrowUp}');
  expect(combobox).toHaveAttribute('aria-activedescendant', 'select-kbd-option-4');

  await user.keyboard('{ArrowDown}{Enter}');
  expect(onChange).toHaveBeenCalledWith(
    expect.objectContaining({ label: 'List item 1', value: 'List item 1', index: 0 })
  );
  expect(combobox).toHaveAttribute('aria-expanded', 'false');
});

it('highlights the first filtered option so Enter picks the best match', async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  const props = getProps({ id: 'select-filter-kbd', onChange, activeElement: null, isCreatable: false, delayDebounce: 0 });

  renderSelect(props);
  const combobox = screen.getByRole('combobox');

  await user.click(combobox);
  // a single keystroke: Input rewrites the DOM value from its debounced
  // callback, which races multi-character typing under jsdom
  await user.keyboard('3');

  // the input change is debounced, the highlight lands with it
  await waitFor(() => {
    expect(combobox).toHaveAttribute('aria-activedescendant', 'select-filter-kbd-option-0');
  });
  await user.keyboard('{Enter}');

  expect(onChange).toHaveBeenCalledWith(
    expect.objectContaining({ label: 'List item 3', value: 'List item 3' })
  );
});

it('reflects parent replacements and resets without emitting a user change', async () => {
  const user = userEvent.setup();
  const options = [{ label: 'Zero', value: 0 }, { label: 'One', value: 1 }];
  const props = getProps({ elements: options, activeElement: options[0] });
  const view = render(<Select {...props} />);
  const field = screen.getByRole('combobox');
  expect(field).toHaveValue('Zero');

  view.rerender(<Select {...props} activeElement={options[1]} />);
  expect(field).toHaveValue('One');
  await user.click(field);
  expect(screen.getByRole('option', { name: 'One' })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByRole('option', { name: 'Zero' })).toHaveAttribute('aria-selected', 'false');

  view.rerender(<Select {...props} activeElement={null} />);
  expect(field).toHaveValue('');
  expect(props.onChange).not.toHaveBeenCalled();
  expect(props.onRemove).not.toHaveBeenCalled();
});

it('distinguishes duplicate labels and preserves a zero value after filtering', async () => {
  const user = userEvent.setup();
  const props = getProps({
    activeElement: null,
    elements: [{ label: 'Other', value: 3 }, { label: 'Same', value: '0' }, { label: 'Same', value: 0 }],
  });
  renderSelect(props);
  await user.type(screen.getByRole('combobox'), 'S');
  const matches = await screen.findAllByRole('option', { name: 'Same' });
  await user.click(matches[1]);
  expect(props.onChange).toHaveBeenCalledTimes(1);
  expect(props.onChange).toHaveBeenCalledWith(expect.objectContaining({ label: 'Same', value: 0 }));
});

it.each(['readOnly', 'disabled'] as const)('locks an open list when the parent enables %s', async flag => {
  const user = userEvent.setup();
  const props = getProps();
  const view = render(<Select {...props} />);
  const field = screen.getByRole('combobox');
  await user.click(field);
  expect(screen.getByRole('listbox')).toBeInTheDocument();

  view.rerender(<Select {...props} {...{ [flag]: true }} />);
  expect(field).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  await user.click(screen.getByText('Select 1'));
  expect(field).toHaveAttribute('aria-expanded', 'false');
  view.rerender(<Select {...props} />);
  expect(field).toHaveAttribute('aria-expanded', 'false');
  expect(props.onChange).not.toHaveBeenCalled();
});

it.each([{ items: [] }, { items: ['Existing'] }])('cannot commit an unmatched query with creation disabled and options $items', async ({ items }) => {
  const user = userEvent.setup();
  const props = getProps({ activeElement: null, elements: items, isCreatable: false });
  renderSelect(props);
  const field = screen.getByRole('combobox');
  await user.type(field, 'Z');
  expect(screen.queryAllByRole('option')).toHaveLength(0);
  expect(screen.queryByText(/Create new/)).not.toBeInTheDocument();
  await user.keyboard('{Enter}');
  expect(props.onChange).not.toHaveBeenCalled();
});

it('allows replacing a non-clearable selection without invoking onRemove', async () => {
  const user = userEvent.setup();
  const props = getProps({ isNotClearable: true });
  const { container } = renderSelect(props);
  expect(container.querySelector('[data-test="btn-delete-value"]')).not.toBeInTheDocument();
  await user.click(screen.getByRole('combobox'));
  await user.click(screen.getByRole('option', { name: 'List item 2' }));
  expect(screen.getByRole('combobox')).toHaveValue('List item 2');
  expect(props.onRemove).not.toHaveBeenCalled();
});
