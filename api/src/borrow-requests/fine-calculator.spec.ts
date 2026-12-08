import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on time', () => {
    const due = new Date('2026-01-10');
    const returned = new Date('2026-01-10');
    expect(calculateFine(due, returned)).toBe(0);
  });

  it('returns 0 when returned early', () => {
    const due = new Date('2026-01-10');
    const returned = new Date('2026-01-08');
    expect(calculateFine(due, returned)).toBe(0);
  });

  it('charges for each day late', () => {
    const due = new Date('2026-01-10');
    const returned = new Date('2026-01-13');
    expect(calculateFine(due, returned)).toBe(30);
  });

  it('counts a part of a day as a full day', () => {
    const due = new Date('2026-01-10T00:00:00Z');
    const returned = new Date('2026-01-10T01:00:00Z'); // one hour late
    expect(calculateFine(due, returned)).toBe(10);
  });

  it('uses the daily rate it is given', () => {
    const due = new Date('2026-01-10');
    const returned = new Date('2026-01-12');
    expect(calculateFine(due, returned, 25)).toBe(50);
  });
});
