import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

import Locale from '../enums/locale';
import getNewReactThemeContext, { ThemeProvider } from '../styles/src';
import { themes } from '../styles/src/themes';
import DatepickerMask from './enums/datepicker-mask';
import Datepicker from './src';
import IDatepicker from './types/idatepicker';

const meta: Meta<typeof Datepicker> = {
  title: 'Components/Datepicker',
  component: Datepicker,
  argTypes: {
    disabled: { control: { type: 'radio' }, options: [true, false] },
    readOnly: { control: { type: 'radio' }, options: [true, false] },
    type: { control: { type: 'select' }, options: ['button', 'text'] },
    locale: { control: { type: 'select' }, options: ['RU', 'EN'] },
    fontSize: { control: { type: 'select' }, options: [10, 12, 14, 16] },
  },
  args: {
    id: 'datepicker',
    name: 'datepicker',
    label: 'label',
    textMessage: 'text message',
    readOnly: false,
    locale: Locale.En,
    fontSize: 14,
    height: 60,
    isErrorMessageDisplayed: false,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const DarkYYYYMMDD: Story = {
  render: (args: IDatepicker) => {
    const [value, setValue] = useState<string>('2022-05-11');
    const ReactThemeContext = getNewReactThemeContext(themes.dark);

    return (
      <ReactThemeContext.Provider value={themes.dark}>
        <div style={{ width: '250px', zoom: 4 }}>
          <Datepicker
            {...args}
            id="datepicker1"
            name="someDatepicker"
            mask={DatepickerMask.DashedYYYYMMDD}
            variant="outlined"
            value={value}
            onChange={(_, v) => setValue(v)}
            onRemove={() => setValue(null)}
            datesContainerAlign="right"
          />
        </div>
      </ReactThemeContext.Provider>
    );
  },
};

export const LightTheme: Story = {
  render: (args: IDatepicker) => {
    const [value, setValue] = useState<string>('03.11.2023');
    const ReactThemeContext = getNewReactThemeContext(themes.light);

    return (
      <ReactThemeContext.Provider value={themes.light}>
        <div style={{ width: '250px', zoom: 2 }}>
          <Datepicker
            {...args}
            id="light-theme-datepicker"
            name="someDatepickerLight"
            width={170}
            variant="outlined"
            value={value}
            locale={Locale.Ru}
            onChange={(_, v) => setValue(v)}
            datesContainerAlign="left"
          />
        </div>
      </ReactThemeContext.Provider>
    );
  },
};

export const DarkTheme: Story = {
  render: (args: IDatepicker) => {
    const [value, setValue] = useState<string | null>(null);
    const ReactThemeContext = getNewReactThemeContext(themes.dark);

    return (
      <ReactThemeContext.Provider value={themes.dark}>
        <div style={{ width: '250px', zoom: 1 }}>
          <Datepicker
            {...args}
            id="dark-theme-datepicker"
            name="someDatepicker"
            width={200}
            variant="outlined"
            value={value}
            locale={Locale.Ru}
            mask={DatepickerMask.DottedDDMMYYYY}
            onChange={(_, v) => setValue(v)}
            onRemove={() => setValue(null)}
            datesContainerAlign="left"
            minDate="02.07.2025"
            maxDate="06.07.2025"
          />
        </div>
      </ReactThemeContext.Provider>
    );
  },
};

function DateForm({ args, commit }: { args: IDatepicker; commit: 'onChange' | 'onBlur' }) {
  const dotted = args.mask === DatepickerMask.DottedDDMMYYYY;
  const [value, setValue] = useState<string | null>(null);
  const [minDate, setMinDate] = useState('');
  const [maxDate, setMaxDate] = useState('');
  const [withRemove, setWithRemove] = useState(true);
  const [events, setEvents] = useState<string[]>([]);
  const log = (event: string, ...params: unknown[]) =>
    setEvents((previous) => [...previous, event + ' ' + JSON.stringify(params)]);
  const handleDate = (event: 'onChange' | 'onBlur') => (name: string | undefined, date: string, valid: boolean) => {
    log(event, name, date, valid);
    if (commit === event) setValue(date);
  };
  const [options, setOptions] = useState({
    isOnInputChangeUsed: false,
    error: undefined as boolean | undefined,
    disabled: false,
    isNotClearable: false,
    errorWhenEmpty: false,
  });

  return (
    <ThemeProvider value={themes.dark}>
      <section style={{ display: 'grid', gap: 12, maxWidth: 420 }}>
        <Datepicker
          {...args}
          datesContainerAlign="left"
          disabled={options.disabled || args.disabled}
          isNotClearable={options.isNotClearable || args.isNotClearable}
          isOnInputChangeUsed={options.isOnInputChangeUsed || args.isOnInputChangeUsed}
          error={options.errorWhenEmpty ? !value : (options.error ?? args.error)}
          id="date"
          name="date"
          label="Date"
          width={200}
          variant="outlined"
          value={value}
          minDate={minDate}
          maxDate={maxDate}
          onChange={handleDate('onChange')}
          onBlur={handleDate('onBlur')}
          onRemove={
            withRemove
              ? (name, date) => {
                  log('onRemove', name, date);
                  setValue(null);
                }
              : undefined
          }
        />
        <button type="button" onClick={() => setValue(dotted ? '15.10.2024' : '2024-10-15')}>
          Load date
        </button>
        <button type="button" onClick={() => setValue(null)}>
          Reset date
        </button>
        <label>
          Minimum date <input id="minimum" value={minDate} onChange={(e) => setMinDate(e.target.value)} />
        </label>
        <label>
          Maximum date <input id="maximum" value={maxDate} onChange={(e) => setMaxDate(e.target.value)} />
        </label>
        <label>
          <input type="checkbox" checked={withRemove} onChange={(e) => setWithRemove(e.target.checked)} /> Register
          onRemove
        </label>
        {(
          [
            ['isOnInputChangeUsed', 'Use input change flag'],
            ['error', 'External error'],
            ['errorWhenEmpty', 'Parent requires a date'],
            ['disabled', 'Disable field'],
            ['isNotClearable', 'Hide clear button'],
          ] as const
        ).map(([key, label]) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={!!options[key]}
              onChange={(e) => setOptions({ ...options, [key]: e.target.checked })}
            />{' '}
            {label}
          </label>
        ))}
        <div>
          Parent value <output id="parent-value">{JSON.stringify(value)}</output>
        </div>
        <details open>
          <summary>Callback history ({events.length})</summary>
          <ol id="events">
            {events.map((event, index) => (
              <li key={index}>{event}</li>
            ))}
          </ol>
        </details>
      </section>
    </ThemeProvider>
  );
}

const formArgs = { locale: Locale.Ru, textMessage: '', isErrorMessageDisplayed: true };

export const ChangeDriven: Story = {
  args: { ...formArgs, mask: DatepickerMask.DottedDDMMYYYY },
  render: (args) => <DateForm args={args} commit="onChange" />,
};

export const BlurDriven: Story = {
  args: { ...formArgs, mask: DatepickerMask.DashedYYYYMMDD },
  render: (args) => <DateForm args={args} commit="onBlur" />,
};
