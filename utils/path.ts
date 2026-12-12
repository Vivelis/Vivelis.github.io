/**
 * Shortens a path so it fits on one line, keeping its beginning.
 * @param path - The path to display.
 * @param maxLength - Maximum length of the result, ellipsis included.
 * @returns The path unchanged when short enough, otherwise truncated with an ellipsis.
 */
export function shortenPath(path: string, maxLength: number): string {
  if (path.length <= maxLength) {
    return path;
  }
  return `${path.slice(0, maxLength - 1)}…`;
}
