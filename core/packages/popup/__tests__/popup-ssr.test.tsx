/** @jest-environment node */
import { renderToString } from 'react-dom/server';
import Popup from '../src';

test('open Popup waits for a browser before mounting its portal', () => {
  expect(renderToString(<Popup isOpen>Server</Popup>)).toBe('');
});
