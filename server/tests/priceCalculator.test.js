const { calculateRental, calculateLateFee } = require('../utils/priceCalculator');

describe('Rental Price Calculator Unit Tests', () => {
  test('calculates correct days and amount for valid dates', () => {
    const startDate = new Date('2026-11-01');
    const endDate = new Date('2026-11-06');
    const pricePerDay = 50;
    const quantity = 2;

    const res = calculateRental(pricePerDay, startDate, endDate, quantity);
    expect(res.durationDays).toBe(5);
    expect(res.rentalAmount).toBe(500); // 50 * 5 * 2
  });

  test('throws error if end date is on or before start date', () => {
    const startDate = new Date('2026-11-06');
    const endDate = new Date('2026-11-01');

    expect(() => calculateRental(50, startDate, endDate)).toThrow(
      'End date must be after start date'
    );
  });

  test('calculates 0 late fee when returned on or before end date', () => {
    const endDate = new Date('2026-11-06');
    const returnDate = new Date('2026-11-05');

    const fee = calculateLateFee(endDate, returnDate, 50, 1);
    expect(fee).toBe(0);
  });

  test('calculates 1.5x daily rate late fee when returned overdue', () => {
    const endDate = new Date('2026-11-06');
    const returnDate = new Date('2026-11-08'); // 2 days late
    const pricePerDay = 100;
    const quantity = 1;

    const fee = calculateLateFee(endDate, returnDate, pricePerDay, quantity);
    expect(fee).toBe(300); // 2 days * 100 * 1.5
  });
});
