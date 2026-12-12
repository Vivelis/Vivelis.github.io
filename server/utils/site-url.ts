import { getRequestHost, getRequestProtocol, type H3Event } from "h3";
import { normalizeSiteUrl } from "../../utils/normalize-site-url";

/**
 * Resolves the public site URL: the configured one, or the one of the current request.
 * @param event - The incoming request event.
 * @returns The absolute site URL, without trailing slash.
 */
export function resolveSiteUrl(event: H3Event): string {
  const configuredSiteUrl = useRuntimeConfig(event).public.siteUrl as string | undefined;
  const requestBaseUrl = `${getRequestProtocol(event)}://${getRequestHost(event)}`;
  return normalizeSiteUrl(configuredSiteUrl) || requestBaseUrl;
}
