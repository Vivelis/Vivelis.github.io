import type { SiteLocale } from "../types/project";

const LANGUAGE_TAGS: Record<SiteLocale, string> = { fr: "fr-FR", en: "en-US" };

/**
 * Gives the BCP 47 language tag used for a site locale (html lang, JSON-LD inLanguage).
 * @param locale - The site locale.
 * @returns The language tag, such as "fr-FR" or "en-US".
 */
export function getLanguageTag(locale: SiteLocale): string {
  return LANGUAGE_TAGS[locale];
}
