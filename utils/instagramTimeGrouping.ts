export function getInstagramTimeGroup(date: Date): string {
  const now = new Date();
  const diffInMilliseconds = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMilliseconds / (1000 * 60 * 60 * 24));
  const diffInWeeks = Math.floor(diffInDays / 7);
  const diffInMonths = Math.floor(diffInDays / 30);

  if (diffInDays === 0) {
    return 'TODAY';
  } else if (diffInDays === 1) {
    return 'YESTERDAY';
  } else if (diffInDays <= 7) {
    return 'THIS WEEK';
  } else if (diffInWeeks === 1) {
    return 'LAST WEEK';
  } else if (diffInWeeks === 2) {
    return '2 WEEKS AGO';
  } else if (diffInWeeks <= 4) {
    return `${diffInWeeks} WEEKS AGO`;
  } else if (diffInMonths === 1) {
    return 'LAST MONTH';
  } else if (diffInMonths <= 12) {
    return `${diffInMonths} MONTHS AGO`;
  } else {
    const diffInYears = Math.floor(diffInMonths / 12);
    return diffInYears === 1 ? 'LAST YEAR' : `${diffInYears} YEARS AGO`;
  }
}

export function groupItemsByTime<T extends { createdAt: string }>(items: T[]): Array<{
  title: string;
  data: T[];
}> {
  // Sort items by date (newest first)
  const sortedItems = [...items].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Group items by time periods
  const groups = new Map<string, T[]>();

  sortedItems.forEach(item => {
    const timeGroup = getInstagramTimeGroup(new Date(item.createdAt));
    if (!groups.has(timeGroup)) {
      groups.set(timeGroup, []);
    }
    groups.get(timeGroup)!.push(item);
  });

  // Convert to array format for SectionList
  return Array.from(groups.entries()).map(([title, data]) => ({
    title,
    data,
  }));
}

export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffInMilliseconds = now.getTime() - date.getTime();
  const diffInMinutes = Math.floor(diffInMilliseconds / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInMinutes < 1) {
    return 'now';
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes}m`;
  } else if (diffInHours < 24) {
    return `${diffInHours}h`;
  } else if (diffInDays < 7) {
    return `${diffInDays}d`;
  } else {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  }
}
