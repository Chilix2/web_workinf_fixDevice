import { formatDistanceToNowStrict, format, isToday, isYesterday, isThisWeek, isThisMonth, isSameMonth, subMonths } from 'date-fns';

function isLastMonth(date: Date): boolean {
  const now = new Date();
  const lastMonth = subMonths(now, 1);
  return isSameMonth(date, lastMonth);
}

export function formatChatTime(date: Date | string): string {
  const messageDate = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - messageDate.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'now';
  }

  const formatted = formatDistanceToNowStrict(messageDate, {
    addSuffix: false,
    roundingMethod: 'floor'
  });

  return formatted
    .replace(' seconds', 's')
    .replace(' minutes', 'm')
    .replace(' minute', 'm')
    .replace(' hours', 'h')
    .replace(' hour', 'h')
    .replace(' days', 'd')
    .replace(' day', 'd')
    .replace(' weeks', 'w')
    .replace(' week', 'w');
}

export function formatNotificationDate(date: Date | string): string {
  const notificationDate = typeof date === 'string' ? new Date(date) : date;
  
  if (isToday(notificationDate)) {
    return 'Today';
  }
  
  if (isYesterday(notificationDate)) {
    return 'Yesterday';
  }
  
  if (isThisWeek(notificationDate)) {
    return 'This Week';
  }
  
  if (isThisMonth(notificationDate)) {
    return 'This Month';
  }
  
  if (isLastMonth(notificationDate)) {
    return format(notificationDate, 'MMMM');
  }
  
  return 'Older';
}

export function formatIndividualNotificationDate(date: Date | string, section: string): string {
  const notificationDate = typeof date === 'string' ? new Date(date) : date;
  
  if (section === 'Today' || section === 'Yesterday') {
    return format(notificationDate, 'h:mm a');
  }
  
  if (section === 'This Week') {
    return format(notificationDate, 'EEEE');
  }
  
  return format(notificationDate, 'MMM d');
}

/**
 * Time formatting utilities
 */

export const formatRelativeTime = (date: Date | null): string => {
  if (!date || isNaN(date.getTime())) {
    return 'Invalid date';
  }
  
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return 'just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }
};

export const formatTimeAgo = (date: Date | null): string => {
  if (!date || isNaN(date.getTime())) {
    return 'Invalid date';
  }
  
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 0) {
    return 'in the future';
  } else if (diffInSeconds < 60) {
    return `${diffInSeconds} seconds ago`;
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minutes ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hours ago`;
  } else if (diffInSeconds < 2592000) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} days ago`;
  } else if (diffInSeconds < 31536000) {
    const months = Math.floor(diffInSeconds / 2592000);
    return `${months} months ago`;
  } else {
    const years = Math.floor(diffInSeconds / 31536000);
    return `${years} years ago`;
  }
};