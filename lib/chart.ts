/** Six round gridline values that contain all values, with room above the highest. */
export function axisTicks(values: number[]) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  for (const step of [1, 2, 5, 10, 20, 50, 100, 200, 500]) {
    const top = (Math.floor(max / step) + 1) * step;
    const bottom = Math.max(0, top - 5 * step);
    if (bottom <= min) return Array.from({ length: 6 }, (_, i) => bottom + i * step);
  }
  throw new RangeError("axisTicks supports values from 0 to 2499");
}
