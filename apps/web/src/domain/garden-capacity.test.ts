const { fits, freeSurface, shortfall, usedSurface } = require('./garden-capacity');

const garden = { totalSurfaceArea: 10 };
const plants = [
  { plantId: 1, surfaceAreaRequired: 3 },
  { plantId: 2, surfaceAreaRequired: 4 },
];

describe('garden capacity', () => {
  test('used surface is the sum of the plants', () => {
    expect(usedSurface([])).toBe(0);
    expect(usedSurface(plants)).toBe(7);
  });

  test('a request of 2 fits and leaves 3 m² free', () => {
    expect(freeSurface(garden, plants)).toBe(3);
    expect(fits(garden, plants, 2)).toBe(true);
    expect(shortfall(garden, plants, 2)).toBe(0);
  });

  test('a request of 3 fits exactly, matching the server rule', () => {
    expect(fits(garden, plants, 3)).toBe(true);
    expect(shortfall(garden, plants, 3)).toBe(0);
  });

  test('a request of 4 does not fit and is 1 m² over', () => {
    expect(fits(garden, plants, 4)).toBe(false);
    expect(shortfall(garden, plants, 4)).toBe(1);
  });

  test('an edited plant is not counted twice', () => {
    expect(freeSurface(garden, plants, 2)).toBe(7);
    expect(fits(garden, plants, 7, 2)).toBe(true);
    expect(shortfall(garden, plants, 7, 2)).toBe(0);
    expect(fits(garden, plants, 8, 2)).toBe(false);
    expect(shortfall(garden, plants, 8, 2)).toBe(1);
  });
});
