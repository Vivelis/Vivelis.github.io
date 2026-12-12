import type { SiteLocale } from "../../types/project";
import { DEFAULT_LOCALE, SITE_LOCALES } from "../../utils/locale";

export interface SitemapPage {
  path: string;
  lastmod?: string;
}

/**
 * Builds the URL path of a page in a given locale (the default locale has no prefix).
 * @param path - Path in the default locale, such as "/" or "/legal".
 * @param locale - The target locale.
 * @returns The localized path, such as "/en" or "/en/legal".
 */
export function localizedPath(path: string, locale: SiteLocale): string {
  if (locale === DEFAULT_LOCALE) {
    return path;
  }
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/**
 * Returns the most recent date of a list of YYYY-MM-DD dates.
 * @param dates - Non-empty list of dates formatted YYYY-MM-DD.
 * @returns The latest date.
 * @throws Error when the list is empty.
 */
export function latestDate(dates: readonly string[]): string {
  const [first, ...others] = dates;
  if (first === undefined) {
    throw new Error("latestDate needs at least one date");
  }
  return others.reduce((latest, date) => (date > latest ? date : latest), first);
}

function toAbsoluteUrl(siteUrl: string, localePath: string): string {
  return localePath === "/" ? siteUrl : siteUrl + localePath;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildAlternateLink(hreflang: string, href: string): string {
  return `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(href)}" />`;
}

function buildUrlEntry(siteUrl: string, page: SitemapPage, locale: SiteLocale): string {
  const alternates = [
    ...SITE_LOCALES.map((alternate) =>
      buildAlternateLink(alternate, toAbsoluteUrl(siteUrl, localizedPath(page.path, alternate))),
    ),
    buildAlternateLink("x-default", toAbsoluteUrl(siteUrl, localizedPath(page.path, DEFAULT_LOCALE))),
  ];
  return [
    "  <url>",
    `    <loc>${escapeXml(toAbsoluteUrl(siteUrl, localizedPath(page.path, locale)))}</loc>`,
    ...(page.lastmod ? [`    <lastmod>${page.lastmod}</lastmod>`] : []),
    ...alternates,
    "  </url>",
  ].join("\n");
}

/**
 * Renders a sitemap with one entry per page and locale, each listing all its language alternates.
 * The home page URL has no trailing slash, like the canonical and hreflang links of the pages.
 * @param siteUrl - Absolute site URL, without trailing slash.
 * @param pages - The pages to list, with their default-locale path and last modification date.
 * @returns The sitemap XML document.
 */
export function buildSitemapXml(siteUrl: string, pages: readonly SitemapPage[]): string {
  const entries = pages.flatMap((page) =>
    SITE_LOCALES.map((locale) => buildUrlEntry(siteUrl, page, locale)),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");
}
