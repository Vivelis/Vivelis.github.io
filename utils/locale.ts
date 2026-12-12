import type { SiteLocale } from "../types/project";

export const SITE_LOCALES: readonly SiteLocale[] = ["fr", "en"];
export const DEFAULT_LOCALE: SiteLocale = "fr";
export const LOCALE_NAMES: Record<SiteLocale, string> = { fr: "Français", en: "English" };

const LANGUAGE_TAGS: Record<SiteLocale, string> = { fr: "fr-FR", en: "en-US" };

/**
 * Tells whether a string is one of the locales supported by the site.
 * @param value - Any string, typically the active i18n locale code.
 * @returns True when the value is a supported locale code.
 */
export function isSiteLocale(value: string): value is SiteLocale {
  return SITE_LOCALES.some((locale) => locale === value);
}

/**
 * Narrows any string to a supported locale.
 * @param value - Any string, typically the active i18n locale code.
 * @returns The value when supported, otherwise the default locale.
 */
export function toSiteLocale(value: string): SiteLocale {
  return isSiteLocale(value) ? value : DEFAULT_LOCALE;
}

/**
 * Gives the BCP 47 language tag used for a site locale (html lang, JSON-LD inLanguage).
 * @param locale - The site locale.
 * @returns The language tag, such as "fr-FR" or "en-US".
 */
export function getLanguageTag(locale: SiteLocale): string {
  return LANGUAGE_TAGS[locale];
}
