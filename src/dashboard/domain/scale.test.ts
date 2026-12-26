import { scale } from './scale';

it.each([
  [0, { step: 1, sections: 1 }],
  [1, { step: 1, sections: 1 }],
  [3, { step: 1, sections: 3 }],
  [4, { step: 1, sections: 4 }],
  [7, { step: 2, sections: 4 }],
  [16, { step: 5, sections: 4 }],
  [130, { step: 50, sections: 3 }],
  [401, { step: 200, sections: 3 }],
])('for a maximum of %i it uses whole steps and at most four lines', (max, expected) => {
  expect(scale(max)).toEqual(expected);
});
