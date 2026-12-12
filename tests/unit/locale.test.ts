import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, getLanguageTag, isSiteLocale, SITE_LOCALES, toSiteLocale } from "../../utils/locale";

describe("isSiteLocale", () => {
  it("accepts the supported locales", () => {
    for (const locale of SITE_LOCALES) {
      expect(isSiteLocale(locale)).toBe(true);
    }
  });

  it("rejects anything else", () => {
    expect(isSiteLocale("de")).toBe(false);
    expect(isSiteLocale("")).toBe(false);
    expect(isSiteLocale("fr-FR")).toBe(false);
  });
});

describe("toSiteLocale", () => {
  it("keeps a supported locale", () => {
    expect(toSiteLocale("en")).toBe("en");
  });

  it("falls back to the default locale", () => {
    expect(toSiteLocale("de")).toBe(DEFAULT_LOCALE);
  });
});

describe("getLanguageTag", () => {
  it("maps site locales to language tags", () => {
    expect(getLanguageTag("fr")).toBe("fr-FR");
    expect(getLanguageTag("en")).toBe("en-US");
  });
});
