import { existsSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import { isValidIsoDate } from "../../utils/date";
import { isHttpUrl } from "../../utils/url";
import { readProjectFiles } from "../support/projects";

const publicDirectory = join(import.meta.dirname, "../../public");
const projectFiles = readProjectFiles();

describe("project content files", () => {
  it("contains projects", () => {
    expect(projectFiles.length).toBeGreaterThan(0);
  });

  it("uses unique slugs", () => {
    const slugs = projectFiles.map(({ project }) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  describe.each(projectFiles)("$fileName", ({ fileName, project }) => {
    it("has a URL-safe slug matching its file name", () => {
      expect(project.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(project.slug).toBe(basename(fileName, ".json"));
    });

    it.each(["en", "fr"] as const)("has a full %s description", (locale) => {
      expect(project[locale].longDescription.length).toBeGreaterThan(0);
      expect(project[locale].longDescription.every((paragraph) => paragraph.trim().length > 0)).toBe(true);
    });

    it("only links to http(s) URLs or in-page anchors", () => {
      expect(isHttpUrl(project.link) || project.link.startsWith("#")).toBe(true);
      for (const optionalLink of [project.demo, project.video]) {
        expect(optionalLink == null || isHttpUrl(optionalLink)).toBe(true);
      }
    });

    it("has a real update date", () => {
      expect(isValidIsoDate(project.updatedAt)).toBe(true);
    });

    it("lists its tech stack", () => {
      expect(project.stack.length).toBeGreaterThan(0);
    });

    it("references images that exist in public/", () => {
      const images = [...(project.images ?? []), ...(project.image ? [project.image] : [])];
      for (const image of images) {
        expect(existsSync(join(publicDirectory, image)), image).toBe(true);
      }
    });
  });
});
