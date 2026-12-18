import { useState, type ComponentType } from 'react';
import type ITextField from '../../packages/textfield/types/itext-field';

type ExampleProps = ITextField & {
  field: ComponentType<ITextField>;
  name: string;
  title: string;
  labeled?: boolean;
  parentControls?: boolean;
};

export default function FieldExample({
  field: Field, title, name, labeled, parentControls, value: initial = '', ...props
}: ExampleProps) {
  const [value, setValue] = useState(initial);
  const [event, setEvent] = useState({ count: 0, last: '—' });
  function record(event: string, fieldName?: string, next?: string | number | null) {
    setEvent(previous => ({ count: previous.count + 1, last: JSON.stringify([event, fieldName, next, typeof next]) }));
    setValue(next ?? '');
  }
  return (
    <section aria-label={title} data-example={name} style={{ maxWidth: 480, marginBottom: 24 }}>
      {labeled ? null : <label htmlFor={name}>{title}</label>}
      <Field {...(labeled ? { label: title } : {})} {...props} id={name} name={name}
        variant="outlined" value={value}
        isNotRunDebounce={props.delayDebounce === undefined}
        onChange={(_event, fieldName, next) => record('onChange', fieldName, next)}
        onRemove={(fieldName, next) => record('onRemove', fieldName, next)} />
      <div>Parent value: <output htmlFor={name}>{JSON.stringify(value)}</output></div>
      <div>Callbacks ({event.count}): <code>{event.last}</code></div>
      {parentControls && <>
        <button onClick={() => setValue('456')}>Load 456</button>
        <button onClick={() => setValue('')}>Reset</button>
      </>}
    </section>
  );
}

export function CommonFieldExamples(props: Pick<ExampleProps, 'field' | 'labeled'>) {
  return (
    <>
      <FieldExample {...props} name="plain" title="Plain text" parentControls />
      <FieldExample {...props} name="grouped" title="Grouped digits" isSeparateNumberFormat />
      <FieldExample {...props} name="numeric" title="Numeric input" type="number" />
      <FieldExample {...props} name="letters" title="Remove digits" regExp={/[0-9_]/gi} />
      <FieldExample {...props} name="prefix" title="Restricted prefixes" regExp={/^(pg_|_|[0-9])|[^а-яa-z0-9_]/gi} />
      <FieldExample {...props} name="delayed-group" title="Debounced grouped digits" isSeparateNumberFormat delayDebounce={300} parentControls />
      <FieldExample {...props} name="delayed" title="Debounced input" delayDebounce={300} />
      <FieldExample {...props} name="disabled" title="Disabled" value="123" disabled />
      <FieldExample {...props} name="readonly" title="Read only" value="123" readOnly />
      <FieldExample {...props} name="keyboard" title="Clear with keyboard" value="123" isNotClearable />
    </>
  );
}
