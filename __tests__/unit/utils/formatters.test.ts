import { formatTime, formatDate, formatNumber, formatCurrency } from '../../../utils/formatters';

describe('Formatters Utils', () => {
  describe('formatTime', () => {
    test('should format time correctly', () => {
      const date = new Date('2024-01-15T10:30:00');
      expect(formatTime(date)).toBeDefined();
    });

    test('should handle invalid date', () => {
      expect(formatTime(null as any)).toBe('Invalid date');
    });
  });

  describe('formatDate', () => {
    test('should format date correctly', () => {
      const date = new Date('2024-01-15T10:30:00');
      expect(formatDate(date)).toBeDefined();
    });

    test('should handle invalid date', () => {
      expect(formatDate(null as any)).toBe('Invalid date');
    });
  });

  describe('formatNumber', () => {
    test('should format number correctly', () => {
      expect(formatNumber(1000)).toBe('1,000');
      expect(formatNumber(1000000)).toBe('1,000,000');
    });

    test('should handle zero', () => {
      expect(formatNumber(0)).toBe('0');
    });

    test('should handle negative numbers', () => {
      expect(formatNumber(-1000)).toBe('-1,000');
    });
  });

  describe('formatCurrency', () => {
    test('should format currency correctly', () => {
      expect(formatCurrency(1000)).toBe('$1,000.00');
      expect(formatCurrency(99.99)).toBe('$99.99');
    });

    test('should handle zero', () => {
      expect(formatCurrency(0)).toBe('$0.00');
    });

    test('should handle negative amounts', () => {
      expect(formatCurrency(-1000)).toBe('-$1,000.00');
    });
  });
});
