import { describe, expect, it } from "vitest";
import { isValidIsoDate } from "../../utils/date";
import { normalizeSiteUrl } from "../../utils/normalize-site-url";

describe("normalizeSiteUrl", () => {
  it("removes trailing slashes and surrounding spaces", () => {
    expect(normalizeSiteUrl("https://example.com/")).toBe("https://example.com");
    expect(normalizeSiteUrl(" https://example.com// ")).toBe("https://example.com");
  });

  it("keeps a clean URL untouched", () => {
    expect(normalizeSiteUrl("https://example.com")).toBe("https://example.com");
  });

  it("returns an empty string when not configured", () => {
    expect(normalizeSiteUrl(undefined)).toBe("");
  });
});

describe("isValidIsoDate", () => {
  it("accepts real dates, leap days included", () => {
    expect(isValidIsoDate("2026-12-12")).toBe(true);
    expect(isValidIsoDate("2028-02-29")).toBe(true);
  });

  it("rejects impossible dates", () => {
    expect(isValidIsoDate("2026-99-99")).toBe(false);
    expect(isValidIsoDate("2026-13-01")).toBe(false);
    expect(isValidIsoDate("2026-02-31")).toBe(false);
    expect(isValidIsoDate("2027-02-29")).toBe(false);
  });

  it("rejects other formats", () => {
    expect(isValidIsoDate("12/12/2026")).toBe(false);
    expect(isValidIsoDate("2026-1-1")).toBe(false);
    expect(isValidIsoDate("")).toBe(false);
  });
});
