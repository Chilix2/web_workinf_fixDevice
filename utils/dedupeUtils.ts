/**
 * Simple utility function to deduplicate arrays by a key getter function
 * @param arr - The array to deduplicate
 * @param keyGetter - Function that returns the key to deduplicate by
 * @returns Deduplicated array
 */
export function dedupeBy<T>(arr: T[], keyGetter: (item: T) => string | number): T[] {
  const seen = new Set<string | number>();
  const result: T[] = [];
  
  for (const item of arr) {
    const key = keyGetter(item);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  
  return result;
}

/**
 * Deduplicate array by a specific property
 * @param arr - The array to deduplicate
 * @param property - The property name to deduplicate by
 * @returns Deduplicated array
 */
export function dedupeByProperty<T>(arr: T[], property: keyof T): T[] {
  return dedupeBy(arr, (item) => String(item[property]));
}

/**
 * Deduplicate array by multiple properties
 * @param arr - The array to deduplicate
 * @param properties - Array of property names to create composite key
 * @returns Deduplicated array
 */
export function dedupeByProperties<T>(arr: T[], properties: (keyof T)[]): T[] {
  return dedupeBy(arr, (item) => 
    properties.map(prop => String(item[prop])).join('|')
  );
}
