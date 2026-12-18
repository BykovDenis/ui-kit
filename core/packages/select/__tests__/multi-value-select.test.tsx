import React, { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Select, { IMultiValueSelect, IOption } from '../src';

const option = (value: string | number, label = String(value)): IOption => ({ value, label });
const a = option('A');
const b = option('B');
const c = option('C');
const props: IMultiValueSelect = {
  id: 'clients',
  name: 'clients',
  label: 'Clients',
  isMulti: true,
  elements: [a, b, c],
  activeElements: [],
};
const field = () => screen.getByRole('combobox', { name: 'Clients' });
const row = (name: string) => screen.getByRole('option', { name });
const clear = () => screen.queryByRole('button', { name: 'Очистить выбор' });

function Controlled(settings: Partial<IMultiValueSelect>) {
  const [selection, select] = useState(settings.activeElements === undefined ? props.activeElements : settings.activeElements);
  return (
    <Select
      {...props}
      {...settings}
      activeElements={selection}
      onChange={(next) => {
        settings.onChange?.(next);
        select(next);
      }}
    />
  );
}

it('shows controlled summaries and toggles by typed value in selection order', async () => {
  const user = userEvent.setup();
  const number = option(1, 'number');
  const string = option('1', 'string');
  const changed = jest.fn();
  render(<Controlled activeElements={null} elements={[number, string]} onChange={changed} />);
  expect(field()).toHaveValue('');
  await user.click(field());
  await user.click(row('string'));
  await user.keyboard('{Escape}');
  expect(field()).toHaveValue('string');
  await user.click(field());
  await user.click(row('number'));
  expect(changed).toHaveBeenLastCalledWith([string, number]);
  await user.keyboard('{Escape}');
  expect(field()).toHaveValue('Выбрано: 2');
  await user.click(field());
  expect(changed).toHaveBeenCalledTimes(2);
  await user.click(row('string'));
  expect(changed).toHaveBeenLastCalledWith([number]);
});

it('retains a missing ID across refresh and allows undo until reopening', async () => {
  const user = userEvent.setup();
  const changed = jest.fn();
  const view = render(<Controlled activeElements={[b]} onChange={changed} />);
  await user.click(field());
  expect(screen.getAllByRole('option')).toEqual([row('B'), row('A'), row('C')]);
  view.rerender(<Controlled elements={[c, a]} onChange={changed} />);
  expect(changed).not.toHaveBeenCalled();
  await user.click(row('B'));
  expect(row('B')).toHaveAttribute('aria-selected', 'false');
  await user.click(row('B'));
  expect(changed).toHaveBeenLastCalledWith([b]);
  await user.click(row('C'));
  await user.click(row('B'));
  expect(screen.getAllByRole('option')).toEqual([row('B'), row('A'), row('C')]);
  await user.keyboard('{Escape}{ArrowDown}');
  expect(screen.getAllByRole('option')).toEqual([row('C'), row('A')]);
});

it.each([[], null])('reflects an external reset to %j while open without emitting a change', async (empty) => {
  const user = userEvent.setup();
  const changed = jest.fn();
  const view = render(<Select {...props} activeElements={[a, b]} onChange={changed} />);
  await user.click(field());
  view.rerender(<Select {...props} activeElements={empty} onChange={changed} />);
  expect(screen.queryAllByRole('option', { selected: true })).toHaveLength(0);
  expect(clear()).toBeNull();
  expect(changed).not.toHaveBeenCalled();
  await user.click(row('C'));
  expect(changed).toHaveBeenCalledWith([c]);
});

it('shows a selection clear button during search only when there is a selection', async () => {
  const user = userEvent.setup();
  const events: unknown[] = [];
  render(<Controlled onChange={(next) => events.push(next)} onRemove={(...args) => events.push(args)} />);
  await user.type(field(), 'A');
  expect(clear()).toBeNull();
  await user.click(row('A'));
  expect(clear()).toHaveAttribute('title', 'Очистить выбор');
  expect(field()).toHaveValue('A');
  await user.click(clear()!);
  expect(events).toEqual([[a], ['clients', null], []]);
  expect(field()).toHaveValue('');
  expect(screen.queryByRole('listbox')).toBeNull();
});

it.each(['disabled', 'readOnly'] as const)('prevents edits when %s', async (key) => {
  const user = userEvent.setup();
  render(<Controlled activeElements={[a]} {...{ [key]: true }} />);
  await user.click(field());
  expect(screen.queryByRole('listbox')).toBeNull();
  expect(clear()).toBeNull();
});

it('respects isNotClearable while allowing individual toggles', async () => {
  const user = userEvent.setup();
  render(<Controlled isNotClearable activeElements={[a]} />);
  expect(clear()).toBeNull();
  await user.click(field());
  await user.click(row('A'));
  expect(row('A')).toHaveAttribute('aria-selected', 'false');
});

it('keeps query, focus and row positions across pointer and keyboard toggles', async () => {
  const user = userEvent.setup();
  const changed = jest.fn();
  const first = option('1234');
  const second = option('1235');
  render(
    <>
      <Controlled elements={[first, second, a]} onChange={changed} />
      <button>Next</button>
    </>
  );
  await user.type(field(), '123');
  expect(screen.getAllByRole('option')).toHaveLength(2);
  expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
  await user.click(row('1234'));
  expect(field()).toHaveFocus();
  await user.keyboard('{ArrowDown}');
  expect(field()).toHaveAttribute('aria-activedescendant', row('1235').id);
  await user.keyboard('{Enter}');
  expect(row('1235')).toHaveAttribute('aria-selected', 'true');
  expect(changed).toHaveBeenLastCalledWith([first, second]);
  expect(field()).toHaveValue('123');
  await user.keyboard('{Escape}');
  expect(field()).toHaveFocus();
  expect(field()).toHaveValue('Выбрано: 2');
  await user.keyboard('{ArrowDown}');
  expect(field()).toHaveValue('');
  expect(screen.getAllByRole('option')).toHaveLength(3);
  await user.tab();
  expect(screen.getByText('Next')).toHaveFocus();
  expect(screen.queryByRole('listbox')).toBeNull();
  await user.click(field());
  await user.click(document.body);
  expect(screen.queryByRole('listbox')).toBeNull();
});

it('searches retained rows and suppresses exact-match creation, including case variants', async () => {
  const user = userEvent.setup();
  const changed = jest.fn();
  const retained = option('ID12345');
  render(<Controlled isCreatable activeElements={[retained]} onChange={changed} />);
  await user.type(field(), '345');
  expect(row('ID12345')).toHaveAttribute('aria-selected', 'true');
  expect(row('Create new 345')).toBeInTheDocument();
  await user.clear(field());
  await user.type(field(), 'id12345');
  expect(screen.getAllByRole('option')).toEqual([row('ID12345')]);
  await user.clear(field());
  await user.type(field(), 'NEW');
  await user.click(row('Create new NEW'));
  expect(changed).toHaveBeenLastCalledWith([retained, { name: 'clients', value: 'NEW', label: 'NEW' }]);
  expect(row('NEW')).toHaveAttribute('aria-selected', 'true');
  expect(field()).toHaveValue('NEW');
});

it('consumes Enter on an empty search inside a form', async () => {
  const user = userEvent.setup();
  const submit = jest.fn((event) => event.preventDefault());
  const changed = jest.fn();
  render(
    <form onSubmit={submit}>
      <Controlled activeElements={[a]} onChange={changed} />
      <button>Submit</button>
    </form>
  );
  await user.type(field(), 'missing{Enter}');
  expect(screen.queryAllByRole('option')).toHaveLength(0);
  expect(field()).toHaveAttribute('aria-expanded', 'true');
  expect(field()).toHaveValue('missing');
  expect(changed).not.toHaveBeenCalled();
  expect(submit).not.toHaveBeenCalled();
  await user.keyboard('{Escape}');
  expect(field()).toHaveValue('A');
});

it('prevents creation with a value already owned by a differently labelled option', async () => {
  const user = userEvent.setup();
  const changed = jest.fn();
  render(<Controlled isCreatable activeElements={[option('123', 'Client A')]} onChange={changed} />);
  await user.type(field(), '123');
  expect(screen.queryByRole('option', { name: 'Create new 123' })).toBeNull();
  await user.keyboard('{Enter}{Escape}');
  expect(changed).not.toHaveBeenCalled();
  expect(field()).toHaveValue('Client A');
});

it.each(['regExp', 'mask'] as const)('filters and creates with the displayed %s query', async (key) => {
  const user = userEvent.setup();
  const changed = jest.fn();
  render(<Controlled isCreatable elements={['1234']} {...{ [key]: /\D/g }} onChange={changed} />);
  await user.type(field(), '123x');
  expect(field()).toHaveValue('123');
  expect(row('1234')).toBeInTheDocument();
  await user.click(row('Create new 123'));
  expect(changed).toHaveBeenLastCalledWith([expect.objectContaining({ label: '123', value: '123' })]);
});

it('closes on Escape from the clear button and restores combobox focus', async () => {
  const user = userEvent.setup();
  render(<Controlled activeElements={[a]} />);
  await user.click(field());
  await user.tab({ shift: true });
  expect(clear()).toHaveFocus();
  await user.keyboard('{Escape}');
  expect(field()).toHaveFocus();
  expect(field()).toHaveAttribute('aria-expanded', 'false');
  expect(field()).toHaveValue('A');
});

it('starts a fresh search when typing after Escape', async () => {
  const user = userEvent.setup();
  render(<Controlled activeElements={[a, b]} />);
  await user.click(field());
  await user.keyboard('{Escape}C');
  expect(field()).toHaveValue('C');
  expect(screen.getAllByRole('option')).toEqual([row('C')]);
});

it('selects only the clicked value when two labels match', async () => {
  const user = userEvent.setup();
  const first = option(101, 'Иванов');
  const second = option(202, 'Иванов');
  const changed = jest.fn();
  render(<Controlled elements={[first, second]} onChange={changed} />);

  await user.click(field());
  const rows = screen.getAllByRole('option', { name: 'Иванов' });
  expect(rows).toHaveLength(2);
  await user.click(rows[1]);
  expect(changed).toHaveBeenLastCalledWith([second]);
  expect(rows[0]).toHaveAttribute('aria-selected', 'false');
  expect(rows[1]).toHaveAttribute('aria-selected', 'true');
});

it('renders one option for a repeated value using its last label', async () => {
  const user = userEvent.setup();
  const last = option(7, 'Б');
  const changed = jest.fn();
  render(<Controlled elements={[option(7, 'А'), last]} onChange={changed} />);

  await user.click(field());
  expect(screen.getAllByRole('option')).toEqual([row('Б')]);
  await user.click(row('Б'));
  expect(changed).toHaveBeenLastCalledWith([last]);
  await user.click(row('Б'));
  expect(changed).toHaveBeenLastCalledWith([]);
});
