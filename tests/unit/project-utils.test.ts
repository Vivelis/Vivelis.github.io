import { describe, expect, it } from "vitest";
import type { Project } from "../../types/project";
import {
  getProjectImages,
  getScreenshots,
  getSocialImage,
  isExternalLink,
  isSiteLocale,
  toMetaDescription,
} from "../../utils/project";

function buildProject(overrides: Partial<Project> = {}): Project {
  const localized = { title: "T", description: "D", longDescription: ["L"] };
  return {
    id: "projects/demo.json",
    slug: "demo",
    updatedAt: "2026-01-01",
    link: "https://example.com",
    stack: [],
    en: localized,
    fr: localized,
    ...overrides,
  };
}

describe("isSiteLocale", () => {
  it("accepts the supported locales", () => {
    expect(isSiteLocale("fr")).toBe(true);
    expect(isSiteLocale("en")).toBe(true);
  });

  it("rejects anything else", () => {
    expect(isSiteLocale("de")).toBe(false);
    expect(isSiteLocale("")).toBe(false);
    expect(isSiteLocale("fr-FR")).toBe(false);
  });
});

describe("toMetaDescription", () => {
  it("collapses line breaks and repeated spaces", () => {
    expect(toMetaDescription("A game.\nThe pitch :\n  you win")).toBe("A game. The pitch : you win");
  });

  it("keeps short text untouched", () => {
    expect(toMetaDescription("Short text")).toBe("Short text");
  });

  it("truncates long text with an ellipsis within the limit", () => {
    const result = toMetaDescription("word ".repeat(100), 160);
    expect(result.length).toBeLessThanOrEqual(160);
    expect(result.endsWith("…")).toBe(true);
  });
});

describe("isExternalLink", () => {
  it("treats absolute URLs as external", () => {
    expect(isExternalLink("https://github.com/Vivelis/libmy")).toBe(true);
  });

  it("treats in-page anchors as internal", () => {
    expect(isExternalLink("#homelab")).toBe(false);
  });
});

describe("getSocialImage", () => {
  it("returns the first raster screenshot", () => {
    const project = buildProject({ images: ["/a.svg", "/b.png", "/c.png"] });
    expect(getSocialImage(project)).toBe("/b.png");
  });

  it("falls back to the cover image when it is raster", () => {
    expect(getSocialImage(buildProject({ image: "/cover.jpg" }))).toBe("/cover.jpg");
  });

  it("ignores SVG-only projects", () => {
    expect(getSocialImage(buildProject({ image: "/cover.svg" }))).toBeUndefined();
  });

  it("returns undefined without any image", () => {
    expect(getSocialImage(buildProject())).toBeUndefined();
  });
});

describe("getProjectImages", () => {
  it("prefers the screenshots list", () => {
    const project = buildProject({ image: "/cover.svg", images: ["/a.png", "/b.png"] });
    expect(getProjectImages(project)).toEqual(["/a.png", "/b.png"]);
  });

  it("falls back to the cover image", () => {
    expect(getProjectImages(buildProject({ image: "/cover.svg" }))).toEqual(["/cover.svg"]);
  });

  it("returns an empty list without any image", () => {
    expect(getProjectImages(buildProject())).toEqual([]);
  });
});

describe("getScreenshots", () => {
  it("excludes the cover thumbnail", () => {
    const project = buildProject({ image: "/a.png", images: ["/a.png", "/b.png"] });
    expect(getScreenshots(project)).toEqual(["/b.png"]);
  });

  it("is empty for a project with only a cover", () => {
    expect(getScreenshots(buildProject({ image: "/cover.svg" }))).toEqual([]);
  });
});
