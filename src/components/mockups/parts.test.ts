import { BOOKINGS, PAYMENTS, SERVICE_TOTALS } from '../../data/mock';
import { barWidth, initialsOf, serviceTone } from './parts';

describe('serviceTone', () => {
  test.each([
    ['Manicura Gel', 'gel'],
    ['Gel', 'gel'],
    ['Uñas Acrílicas', 'acril'],
    ['Acrílicas', 'acril'],
    ['Pedicura Spa', 'pedi'],
    ['Pedicura', 'pedi'],
    ['Nail Art Diseño', 'art'],
    ['Nail Art', 'art'],
    ['Manicura Clásica', 'clasica'],
    ['Clásica', 'clasica'],
  ] as const)('%s -> %s', (service, tone) => {
    expect(serviceTone(service)).toBe(tone);
  });

  test('full and short names of the same service share a tone across the mock data', () => {
    // Each SERVICE_TOTALS bar has the same tone as the bookings/payments rows of that service.
    const full = [...BOOKINGS, ...PAYMENTS].map((r) => r.service);
    const tones = new Set(full.map(serviceTone));
    expect(new Set(SERVICE_TOTALS.map((s) => serviceTone(s.service)))).toEqual(tones);
    expect(tones.size).toBe(5); // every service has its own colour
  });
});

describe('initialsOf', () => {
  test.each([
    ['Sofía Ramírez', 'SR'],
    ['Ana María Pérez', 'AM'],
    ['  lucía   fernández ', 'LF'],
    ['Karen', 'K'],
    ['', ''],
  ])('%j -> %j', (name, initials) => {
    expect(initialsOf(name)).toBe(initials);
  });
});

describe('barWidth', () => {
  test('percent of the max, rounded to two decimals', () => {
    expect(barWidth(90, 90)).toBe(100);
    expect(barWidth(30, 90)).toBe(33.33);
    expect(barWidth(65, 90)).toBe(72.22);
    expect(barWidth(0, 90)).toBe(0);
  });
});
