/**
 * Keeps only what can be part of a positive number, with at most two decimals: "1a2,555" gives "12.55".
 * Whole-number fields must reject the dot with a pattern: dropping it while typing would turn 3.5 into 35.
 */
export function cleanNumber(text: string, digits: number) {
  const [whole, ...rest] = text.replace(/,/g, ".").replace(/[^\d.]/g, "").split(".");
  return whole.slice(0, digits) + (rest.length ? "." + rest.join("").slice(0, 2) : "");
}
