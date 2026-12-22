const { paginationMeta } = require('../utils/pagination');

describe('Pagination Meta Helper Unit Tests', () => {
  test('returns correct pages, hasNext, and hasPrev', () => {
    const meta = paginationMeta(45, 2, 10);
    expect(meta.total).toBe(45);
    expect(meta.page).toBe(2);
    expect(meta.limit).toBe(10);
    expect(meta.pages).toBe(5);
    expect(meta.hasNext).toBe(true);
    expect(meta.hasPrev).toBe(true);
  });

  test('handles first page correctly', () => {
    const meta = paginationMeta(15, 1, 10);
    expect(meta.hasPrev).toBe(false);
    expect(meta.hasNext).toBe(true);
  });

  test('handles last page correctly', () => {
    const meta = paginationMeta(20, 2, 10);
    expect(meta.hasPrev).toBe(true);
    expect(meta.hasNext).toBe(false);
  });
});
