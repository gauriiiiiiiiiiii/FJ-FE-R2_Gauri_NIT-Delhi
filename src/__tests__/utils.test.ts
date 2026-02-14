import { describe, it, expect } from 'vitest';
import {
  generateId,
  formatCurrency,
  calculateDistance,
  estimateFare,
  clamp,
  getInitials,
} from '@/lib/utils';

// ============================================================
// Unit Tests for utility functions
// ============================================================

describe('generateId', () => {
  it('returns a non-empty string', () => {
    const id = generateId();
    expect(id).toBeTruthy();
    expect(typeof id).toBe('string');
  });

  it('generates unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });
});

describe('formatCurrency', () => {
  it('formats INR by default', () => {
    const result = formatCurrency(1000);
    expect(result).toContain('1,000');
    expect(result).toMatch(/₹/);
  });

  it('formats zero correctly', () => {
    const result = formatCurrency(0);
    expect(result).toContain('0');
  });

  it('formats decimal values', () => {
    const result = formatCurrency(99.5);
    expect(result).toContain('99');
  });
});

describe('calculateDistance', () => {
  it('returns 0 for the same point', () => {
    expect(calculateDistance(28.6139, 77.2090, 28.6139, 77.2090)).toBe(0);
  });

  it('calculates distance between India Gate and Red Fort (~5 km)', () => {
    const dist = calculateDistance(28.6129, 77.2295, 28.6562, 77.2410);
    expect(dist).toBeGreaterThan(3);
    expect(dist).toBeLessThan(7);
  });

  it('calculates long distance correctly (Delhi to Mumbai ~1,150 km)', () => {
    const dist = calculateDistance(28.6139, 77.2090, 19.0760, 72.8777);
    expect(dist).toBeGreaterThan(1000);
    expect(dist).toBeLessThan(1300);
  });
});

describe('estimateFare', () => {
  it('returns correct structure', () => {
    const fare = estimateFare(10, 'economy');
    expect(fare).toHaveProperty('baseFare');
    expect(fare).toHaveProperty('distanceFare');
    expect(fare).toHaveProperty('timeFare');
    expect(fare).toHaveProperty('surgeFare');
    expect(fare).toHaveProperty('total');
  });

  it('economy base fare is ₹50', () => {
    const fare = estimateFare(10, 'economy');
    expect(fare.baseFare).toBe(50);
  });

  it('premium base fare is ₹100', () => {
    const fare = estimateFare(10, 'premium');
    expect(fare.baseFare).toBe(100);
  });

  it('xl base fare is ₹150', () => {
    const fare = estimateFare(10, 'xl');
    expect(fare.baseFare).toBe(150);
  });

  it('total equals sum of components', () => {
    const fare = estimateFare(10, 'economy');
    expect(fare.total).toBe(fare.baseFare + fare.distanceFare + fare.timeFare + fare.surgeFare);
  });

  it('longer distance costs more', () => {
    const short = estimateFare(5, 'economy');
    const long = estimateFare(20, 'economy');
    expect(long.total).toBeGreaterThan(short.total);
  });

  it('premium is more expensive than economy', () => {
    const economy = estimateFare(10, 'economy');
    const premium = estimateFare(10, 'premium');
    expect(premium.total).toBeGreaterThan(economy.total);
  });
});

describe('clamp', () => {
  it('clamps value below min', () => {
    expect(clamp(-5, 0, 100)).toBe(0);
  });

  it('clamps value above max', () => {
    expect(clamp(200, 0, 100)).toBe(100);
  });

  it('returns value within range', () => {
    expect(clamp(50, 0, 100)).toBe(50);
  });

  it('handles equal min and max', () => {
    expect(clamp(50, 10, 10)).toBe(10);
  });
});

describe('getInitials', () => {
  it('returns correct initials', () => {
    expect(getInitials('Gauri', 'Sharma')).toBe('GS');
  });

  it('returns uppercase', () => {
    expect(getInitials('arjun', 'singh')).toBe('AS');
  });

  it('handles single character names', () => {
    expect(getInitials('A', 'B')).toBe('AB');
  });
});
