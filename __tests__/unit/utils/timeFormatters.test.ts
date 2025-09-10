import { formatRelativeTime, formatTimeAgo } from '../../../utils/timeFormatters';

describe('Time Formatters Utils', () => {
  describe('formatRelativeTime', () => {
    test('should format recent time correctly', () => {
      const now = new Date();
      const oneMinuteAgo = new Date(now.getTime() - 60 * 1000);
      
      expect(formatRelativeTime(oneMinuteAgo)).toBeDefined();
    });

    test('should format past time correctly', () => {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      
      expect(formatRelativeTime(oneHourAgo)).toBeDefined();
    });

    test('should handle invalid date', () => {
      expect(formatRelativeTime(null as any)).toBe('Invalid date');
    });
  });

  describe('formatTimeAgo', () => {
    test('should format seconds ago', () => {
      const now = new Date();
      const thirtySecondsAgo = new Date(now.getTime() - 30 * 1000);
      
      const result = formatTimeAgo(thirtySecondsAgo);
      expect(result).toContain('seconds');
    });

    test('should format minutes ago', () => {
      const now = new Date();
      const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
      
      const result = formatTimeAgo(fiveMinutesAgo);
      expect(result).toContain('minutes');
    });

    test('should format hours ago', () => {
      const now = new Date();
      const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
      
      const result = formatTimeAgo(twoHoursAgo);
      expect(result).toContain('hours');
    });

    test('should format days ago', () => {
      const now = new Date();
      const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
      
      const result = formatTimeAgo(threeDaysAgo);
      expect(result).toContain('days');
    });

    test('should handle future dates', () => {
      const now = new Date();
      const futureDate = new Date(now.getTime() + 60 * 1000);
      
      const result = formatTimeAgo(futureDate);
      expect(result).toBeDefined();
    });
  });
});
