/**
 * Tells whether a string is an absolute http or https URL.
 * @param value - The string to check.
 * @returns False for other schemes (javascript:, data:, ...) and for unparsable values.
 */
export function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}
