export function getTimeBucket(date: Date): string {
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) {
    return 'Today';
  } else if (diffInDays === 1) {
    return 'Yesterday';
  } else if (diffInDays <= 7) {
    return 'Last Week';
  } else if (diffInDays <= 14) {
    return '2 Weeks';
  } else if (diffInDays <= 30) {
    return 'Last Month';
  } else {
    return 'Older';
  }
}

export function groupByTimeBucket<T extends { timestamp: Date }>(items: T[]): Array<{ title: string; data: T[] }> {
  const buckets: { [key: string]: T[] } = {};
  
  items.forEach(item => {
    const bucket = getTimeBucket(item.timestamp);
    if (!buckets[bucket]) {
      buckets[bucket] = [];
    }
    buckets[bucket].push(item);
  });

  const bucketOrder = ['Today', 'Yesterday', 'Last Week', '2 Weeks', 'Last Month', 'Older'];
  
  return bucketOrder
    .filter(bucket => buckets[bucket] && buckets[bucket].length > 0)
    .map(bucket => ({
      title: bucket,
      data: buckets[bucket].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    }));
}
