import { describe, expect, it } from "vitest";
import { buildSitemapXml, latestDate, localizedPath } from "../../server/utils/sitemap";

describe("localizedPath", () => {
  it("leaves the default locale unprefixed", () => {
    expect(localizedPath("/", "fr")).toBe("/");
    expect(localizedPath("/legal", "fr")).toBe("/legal");
  });

  it("prefixes the other locale", () => {
    expect(localizedPath("/", "en")).toBe("/en");
    expect(localizedPath("/projects/junqo", "en")).toBe("/en/projects/junqo");
  });
});

describe("latestDate", () => {
  it("returns the most recent date", () => {
    expect(latestDate(["2026-01-05", "2026-12-12", "2025-03-01"])).toBe("2026-12-12");
  });

  it("throws on an empty list", () => {
    expect(() => latestDate([])).toThrow();
  });
});

describe("buildSitemapXml", () => {
  const xml = buildSitemapXml("https://example.com", [
    { path: "/", lastmod: "2026-12-12" },
    { path: "/projects/junqo", lastmod: "2026-11-01" },
  ]);

  it("lists every page in both locales", () => {
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    expect(locs).toEqual([
      "https://example.com",
      "https://example.com/en",
      "https://example.com/projects/junqo",
      "https://example.com/en/projects/junqo",
    ]);
  });

  it("uses the stored lastmod of each page", () => {
    expect(xml).toContain("<lastmod>2026-12-12</lastmod>");
    expect(xml).toContain("<lastmod>2026-11-01</lastmod>");
  });

  it("declares fr, en and x-default alternates on every entry", () => {
    const entryCount = xml.split("<url>").length - 1;
    expect(xml.split('hreflang="fr"').length - 1).toBe(entryCount);
    expect(xml.split('hreflang="en"').length - 1).toBe(entryCount);
    expect(xml.split('hreflang="x-default"').length - 1).toBe(entryCount);
  });

  it("writes the home page URL without trailing slash", () => {
    expect(xml).toContain('hreflang="x-default" href="https://example.com" />');
    expect(xml).not.toContain('"https://example.com/"');
  });

  it("points alternates of a page to the same pair of URLs", () => {
    expect(xml).toContain('hreflang="en" href="https://example.com/en/projects/junqo"');
    expect(xml).toContain('hreflang="x-default" href="https://example.com/projects/junqo"');
  });

  it("omits lastmod for a page without date", () => {
    const withoutDate = buildSitemapXml("https://example.com", [{ path: "/" }]);
    expect(withoutDate).not.toContain("<lastmod>");
    expect(withoutDate).toContain("<loc>https://example.com</loc>");
  });

  it("escapes special characters", () => {
    const escaped = buildSitemapXml("https://example.com", [{ path: "/a&b", lastmod: "2026-01-01" }]);
    expect(escaped).toContain("/a&amp;b");
  });
});
