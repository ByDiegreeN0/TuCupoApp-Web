import { vi } from 'vitest';
import type { Business } from '../domain/business';
import { createBusinessStore } from './business';

const spa: Business = {
  id: 'b2',
  code: 'SPA-ROSA',
  name: 'Spa Rosa',
  tagline: '',
  logo: null,
  theme: { mode: 'LIGHT', primary: '#db2777', onPrimary: '#ffffff' },
};

function prepare(saved: string | null = null) {
  let text = saved;
  const applyTheme = vi.fn();
  const store = createBusinessStore({
    storage: { read: async () => text, save: async (value) => void (text = value) },
    applyTheme,
  });
  return { store, applyTheme, savedText: () => text };
}

it('starts without a business, with the colors the app already has', async () => {
  const { store, applyTheme } = prepare();
  await store.getState().restore();
  expect(store.getState().business).toBeNull();
  expect(applyTheme).not.toHaveBeenCalled();
});

it('remembers a business for the next time the app opens, with its colors', async () => {
  const first = prepare();
  first.store.getState().remember(spa);
  expect(first.store.getState().business).toEqual(spa);
  expect(first.applyTheme).toHaveBeenCalledWith(spa.theme);

  const next = prepare(first.savedText());
  await next.store.getState().restore();
  expect(next.store.getState().business).toEqual(spa);
  expect(next.applyTheme).toHaveBeenCalledWith(spa.theme);
});

it('changes the theme only when the colors change', () => {
  const { store, applyTheme } = prepare();
  store.getState().remember(spa);
  store.getState().remember({ ...spa, name: 'Spa Rosa Norte', theme: { ...spa.theme } });
  expect(store.getState().business?.name).toBe('Spa Rosa Norte');
  expect(applyTheme).toHaveBeenCalledTimes(1);

  store.getState().remember({ ...spa, theme: { ...spa.theme, mode: 'DARK' } });
  expect(applyTheme).toHaveBeenCalledTimes(2);
});

it.each(['not json', '{}', JSON.stringify({ ...spa, theme: { ...spa.theme, primary: 'red' } })])(
  'ignores something saved that it does not understand: %s',
  async (saved) => {
    const { store, applyTheme } = prepare(saved);
    await store.getState().restore();
    expect(store.getState().business).toBeNull();
    expect(applyTheme).not.toHaveBeenCalled();
  },
);
