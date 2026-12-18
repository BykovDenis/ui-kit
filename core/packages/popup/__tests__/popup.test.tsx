import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';

import getNewReactThemeContext from '../../styles/src';
import { themes } from '../../styles/src/themes';
import Popup from '../src';

const escape = () => {
  fireEvent.keyDown(document, { key: 'Escape' });
  fireEvent.keyUp(document, { key: 'Escape' });
};

describe('Popup', () => {
  const ReactThemeContext = getNewReactThemeContext(themes.light);

  const renderPopup = (isOpen: boolean, width?: number | string, zIndex?: number | string) =>
    render(
      <ReactThemeContext.Provider value={themes.light}>
        <Popup isOpen={isOpen} width={width} zIndex={zIndex}>
          <div>Popup content</div>
        </Popup>
      </ReactThemeContext.Provider>
    );

  test('does not render popup content when closed', () => {
    renderPopup(false);

    expect(screen.queryByText('Popup content')).not.toBeInTheDocument();
  });

  test('renders popup content in portal when open', () => {
    renderPopup(true);

    expect(screen.getByText('Popup content')).toBeInTheDocument();
  });

  test('applies custom width and zIndex', () => {
    renderPopup(true, 320, 1234);

    const popupContent = screen.getByText('Popup content');
    const popup = popupContent.parentElement as HTMLElement;

    expect(popup).toHaveStyle({ width: '320px' });
    expect(popup).toHaveStyle({ zIndex: '1234' });
  });

  test('is a labelled dialog, moves focus in on open and back on close, closes on Escape', async () => {
    const onClose = jest.fn();
    const outsideButton = document.createElement('button');
    outsideButton.textContent = 'opener';
    document.body.appendChild(outsideButton);
    outsideButton.focus();

    const view = render(
      <ReactThemeContext.Provider value={themes.light}>
        <Popup isOpen={true} onClose={onClose} aria-label="Notifications">
          <div>Popup content</div>
        </Popup>
      </ReactThemeContext.Provider>
    );

    const dialog = await screen.findByRole('dialog', { name: 'Notifications' });
    expect(dialog).toHaveFocus();

    fireEvent.keyUp(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    view.rerender(
      <ReactThemeContext.Provider value={themes.light}>
        <Popup isOpen={false} onClose={onClose} aria-label="Notifications">
          <div>Popup content</div>
        </Popup>
      </ReactThemeContext.Provider>
    );

    await waitFor(() => {
      expect(outsideButton).toHaveFocus();
    });
    outsideButton.remove();
  });
});

describe('Popup interaction contract', () => {
  test('uses current callbacks, retains edits on declined requests and unmounts on close under StrictMode', () => {
    const onClose = jest.fn();
    const old = jest.fn();
    const current = jest.fn();
    const show = (request: typeof old, isOpen = true) => (
      <React.StrictMode>
        <Popup isOpen={isOpen} onClose={onClose} onCloseRequest={request} closeOnOutsideClick>
          <input defaultValue="initial" />
        </Popup>
      </React.StrictMode>
    );
    const view = render(show(old));
    const field = screen.getByRole('textbox');
    fireEvent.change(field, { target: { value: 'edited' } });
    view.rerender(show(current));
    escape();
    fireEvent.click(document.body);
    expect(current.mock.calls).toEqual([['escape'], ['outside-click']]);
    expect(old).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toBe(field);
    expect(field).toHaveValue('edited');
    view.rerender(show(current, false));
    escape();
    expect(current).toHaveBeenCalledTimes(2);
    view.rerender(show(current));
    expect(screen.getByRole('textbox')).toHaveValue('initial');
  });

  test('keeps the zero-argument fallback and respects explicit false over theme defaults', () => {
    const onClose = jest.fn();
    const Theme = getNewReactThemeContext();
    const value = { ...themes.light, components: { Popup: { closeOnOutsideClick: true, closeOnEscape: false } } };
    const view = render(
      <Theme.Provider value={value}>
        <Popup isOpen onClose={onClose} />
      </Theme.Provider>
    );
    escape();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(document.body);
    expect(onClose.mock.calls).toEqual([[]]);
    view.rerender(
      <Theme.Provider value={value}>
        <Popup isOpen closeOnOutsideClick={false} closeOnEscape onClose={onClose} />
      </Theme.Provider>
    );
    fireEvent.click(document.body);
    escape();
    expect(onClose.mock.calls).toEqual([[], []]);
  });

  test('leaves focus in the input when autoFocus is disabled and accepts labelledby', () => {
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();
    const view = render(
      <>
        <span id="name">Editing</span>
        <Popup isOpen aria-labelledby="name" autoFocus={false} />
      </>
    );
    expect(screen.getByRole('dialog', { name: 'Editing' })).toBeInTheDocument();
    expect(input).toHaveFocus();
    view.unmount();
    input.remove();
  });

  test('closed instances do not measure their anchors', () => {
    const button = document.createElement('button');
    const measure = jest.spyOn(button, 'getBoundingClientRect');
    render(
      <>
        {[1, 2, 3].map((i) => (
          <Popup key={i} isOpen={false} anchorRef={{ current: button }} />
        ))}
      </>
    );
    expect(measure).not.toHaveBeenCalled();
  });

  test('an editor can consume Escape before the Popup', () => {
    const onClose = jest.fn();
    render(
      <Popup isOpen onClose={onClose}>
        <input onKeyDown={(e) => e.preventDefault()} />
      </Popup>
    );
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' });
    fireEvent.keyUp(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
    escape();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

test('detaches positioning listeners after closing and unmounting in StrictMode', async () => {
  const button = document.createElement('button');
  document.body.appendChild(button);
  const anchor = { current: button };
  const measure = jest.spyOn(button, 'getBoundingClientRect');
  const example = (isOpen: boolean) => (
    <React.StrictMode>
      <Popup isOpen={isOpen} anchorRef={anchor} />
    </React.StrictMode>
  );
  const view = render(example(true));
  await waitFor(() => expect(measure).toHaveBeenCalled());
  view.rerender(example(false));
  measure.mockClear();
  fireEvent.scroll(window);
  fireEvent.resize(window);
  expect(measure).not.toHaveBeenCalled();
  view.rerender(example(true));
  await waitFor(() => expect(measure).toHaveBeenCalled());
  view.unmount();
  measure.mockClear();
  fireEvent.resize(window);
  expect(measure).not.toHaveBeenCalled();
  button.remove();
});

describe('Popup branches', () => {
  test.each([true, false])('mounts the deepest Escape owner first, closeOnEscape=%s', (enabled) => {
    const parent = jest.fn();
    const child = jest.fn();
    render(
      <Popup isOpen onClose={parent}>
        <Popup isOpen onClose={child} closeOnEscape={enabled}>
          Child
        </Popup>
      </Popup>
    );
    escape();
    expect(parent).not.toHaveBeenCalled();
    expect(child).toHaveBeenCalledTimes(enabled ? 1 : 0);
  });

  test('an outside click can dismiss the parent independently of the child', () => {
    const parent = jest.fn();
    const child = jest.fn();
    render(
      <Popup isOpen closeOnOutsideClick onClose={parent}>
        <Popup isOpen onClose={child}>
          Child
        </Popup>
      </Popup>
    );
    fireEvent.click(document.body);
    expect(parent).toHaveBeenCalledTimes(1);
    expect(child).not.toHaveBeenCalled();
  });

  test('restoring a hidden branch preserves the active independent panel', () => {
    const a = jest.fn();
    const b = jest.fn();
    const ref = React.createRef<HTMLButtonElement>();
    const show = (visible: boolean) => (
      <>
        {visible && <button ref={ref}>First</button>}
        <Popup isOpen anchorRef={ref} onClose={a} autoFocus={false} />
        <Popup isOpen onClose={b}>
          <input />
        </Popup>
      </>
    );
    const view = render(show(true));
    screen.getByRole('textbox').focus();
    view.rerender(show(false));
    view.rerender(show(true));
    expect(screen.getByRole('textbox')).toHaveFocus();
    escape();
    expect(b).toHaveBeenCalledTimes(1);
    expect(a).not.toHaveBeenCalled();
  });

  test('a cancelled pointer gesture does not swallow a subsequent keyboard click', () => {
    const close = jest.fn();
    render(<Popup isOpen closeOnOutsideClick onClose={close} />);
    fireEvent.pointerDown(document.body);
    fireEvent.pointerCancel(document.body);
    fireEvent.click(document.body, { detail: 0 });
    expect(close).toHaveBeenCalledTimes(1);
  });
});
