import { describe, it, expect } from 'vitest';
import { mmToPoints, getPagesToStamp } from '../pdfProcessor';

describe('mmToPoints', () => {
  it('should convert 1mm to correct points', () => {
    expect(mmToPoints(1)).toBeCloseTo(2.8346, 3);
  });

  it('should convert 40mm to correct points', () => {
    expect(mmToPoints(40)).toBeCloseTo(113.386, 2);
  });

  it('should return 0 for 0mm', () => {
    expect(mmToPoints(0)).toBe(0);
  });

  it('should handle negative values', () => {
    expect(mmToPoints(-10)).toBeCloseTo(-28.346, 2);
  });
});

describe('getPagesToStamp', () => {
  it('returns empty array for "none" mode', () => {
    const result = getPagesToStamp(5, { enabled: true, mode: 'none' });
    expect(result).toEqual([]);
  });

  it('returns first page index for "first" mode', () => {
    const result = getPagesToStamp(5, { enabled: true, mode: 'first' });
    expect(result).toEqual([0]);
  });

  it('returns last page index for "last" mode', () => {
    const result = getPagesToStamp(5, { enabled: true, mode: 'last' });
    expect(result).toEqual([4]);
  });

  it('returns all page indices for "all" mode', () => {
    const result = getPagesToStamp(3, { enabled: true, mode: 'all' });
    expect(result).toEqual([0, 1, 2]);
  });

  it('returns single page for "all" mode with 1 page', () => {
    const result = getPagesToStamp(1, { enabled: true, mode: 'all' });
    expect(result).toEqual([0]);
  });

  it('returns empty array for "none" mode regardless of page count', () => {
    const result = getPagesToStamp(100, { enabled: true, mode: 'none' });
    expect(result).toEqual([]);
  });

  it('handles custom pages mode with valid pages', () => {
    const result = getPagesToStamp(10, {
      enabled: true,
      mode: 'custom',
      customPages: [1, 3, 5],
    });
    expect(result).toEqual([0, 2, 4]);
  });

  it('filters out invalid custom page numbers', () => {
    const result = getPagesToStamp(5, {
      enabled: true,
      mode: 'custom',
      customPages: [1, 3, 10, -1],
    });
    expect(result).toEqual([0, 2]);
  });

  it('returns last page for custom mode without customPages', () => {
    const result = getPagesToStamp(5, { enabled: true, mode: 'custom' });
    expect(result).toEqual([4]);
  });
});
