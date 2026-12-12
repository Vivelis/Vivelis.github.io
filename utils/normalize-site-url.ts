/**
 * Cleans a configured site URL so it can be concatenated with paths.
 * @param siteUrl - The configured URL, possibly undefined, padded with spaces or ending with slashes.
 * @returns The URL without surrounding spaces or trailing slash, or an empty string when not configured.
 */
export function normalizeSiteUrl(siteUrl: string | undefined): string {
  return (siteUrl ?? "").trim().replace(/\/+$/, "");
}
