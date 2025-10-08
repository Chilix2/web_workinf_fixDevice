/**
 * Utility functions for formatting data
 */

export const formatTime = (date: Date | null): string => {
  if (!date || isNaN(date.getTime())) {
    return 'Invalid date';
  }
  
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};

export const formatDate = (date: Date | null): string => {
  if (!date || isNaN(date.getTime())) {
    return 'Invalid date';
  }
  
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatNumber = (num: number): string => {
  return num.toLocaleString('en-US');
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

export const formatSocialNumber = (num: number): string => {
  if (num < 1000) {
    // Numbers under 1000: show as-is (10, 100, 999)
    return num.toString();
  } else if (num < 1000000) {
    // Numbers 1000-999999: use K format
    const thousands = num / 1000;
    if (thousands >= 100) {
      // 100K and above: no decimal (100K, 999K)
      return `${Math.floor(thousands)}K`;
    } else if (thousands >= 10) {
      // 10K-99K: no decimal (10K, 45K, 99K)
      return `${Math.floor(thousands)}K`;
    } else {
      // 1K-9.9K: one decimal only if needed (1K, 1.1K, 2.5K)
      const rounded = Math.round(thousands * 10) / 10;
      return rounded % 1 === 0 ? `${Math.floor(rounded)}K` : `${rounded}K`;
    }
  } else {
    // Numbers 1M and above: use M format
    const millions = num / 1000000;
    if (millions >= 10) {
      // 10M and above: no decimal (10M, 45M, 999M)
      return `${Math.floor(millions)}M`;
    } else {
      // 1M-9.9M: one decimal only if needed (1M, 1.1M, 2.5M)
      const rounded = Math.round(millions * 10) / 10;
      return rounded % 1 === 0 ? `${Math.floor(rounded)}M` : `${rounded}M`;
    }
  }
};