import { matches, initials } from './text';

describe('matches', () => {
  it('ignores accents and case', () => {
    expect(matches('Andrés Peña', 'andres pena')).toBe(true);
  });

  it('requires every word, in any order', () => {
    expect(matches('Laura Gómez Ruiz', 'ruiz laura')).toBe(true);
    expect(matches('Laura Gómez Ruiz', 'laura torres')).toBe(false);
  });

  it('accepts everything when the search is empty', () => {
    expect(matches('Laura', '  ')).toBe(true);
  });
});

it('takes the initials of the first two names', () => {
  expect(initials('laura gómez ruiz')).toBe('LG');
  expect(initials('Laura')).toBe('L');
  expect(initials('')).toBe('');
});

it('takes the initials only from letters, never half an emoji', () => {
  expect(initials('😀 ana ríos')).toBe('AR');
  expect(initials('🇨🇴ángela')).toBe('Á');
  expect(initials('😀😀 🎉')).toBe('');
});
