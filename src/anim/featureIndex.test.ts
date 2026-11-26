import { featureIndexFromProgress } from './featureIndex';

test.each([
  [0, 0],
  [0.34, 1],
  [0.99, 2],
  [1, 2],
  [-0.2, 0],
])('progress %f → %i', (p, i) => expect(featureIndexFromProgress(p, 3)).toBe(i));

test.each([
  [1 / 3, 1],
  [2 / 3, 2],
  [0.3333333, 0],
  [1e-12, 0],
  [1 - 1e-12, 2],
  [1.7, 2],
  [Infinity, 2],
  [-Infinity, 0],
])('edges: progress %f → %i', (p, i) => expect(featureIndexFromProgress(p, 3)).toBe(i));

test('NaN progress falls back to the first feature', () => {
  expect(featureIndexFromProgress(Number.NaN, 3)).toBe(0);
});

test('a single feature is always index 0', () => {
  expect(featureIndexFromProgress(0, 1)).toBe(0);
  expect(featureIndexFromProgress(0.5, 1)).toBe(0);
  expect(featureIndexFromProgress(1, 1)).toBe(0);
});

test('an empty or invalid count never yields a negative index', () => {
  expect(featureIndexFromProgress(0.5, 0)).toBe(0);
  expect(featureIndexFromProgress(0.5, -2)).toBe(0);
  expect(featureIndexFromProgress(0.5, Number.NaN)).toBe(0);
});

test('the middle of each segment maps to its own index', () => {
  [0, 1, 2, 3].forEach((i) => expect(featureIndexFromProgress((i + 0.5) / 4, 4)).toBe(i));
});
