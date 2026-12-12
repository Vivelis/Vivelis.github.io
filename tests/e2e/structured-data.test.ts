import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getPage } from "../support/page";
import { isRecord, readProjectFiles } from "../support/projects";

const projectFiles = readProjectFiles();

function readJsonLd(html: string): Record<string, unknown>[] {
  return [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((match): unknown => JSON.parse(match[1] ?? "null"))
    .filter(isRecord);
}

describe("structured data and social image", () => {
  it("describes the site owner on the home page", async () => {
    const { html } = await getPage("/");
    const person = readJsonLd(html).find((node) => node["@type"] === "Person");
    expect(person).toBeDefined();
    expect(String(person?.["@id"])).toMatch(/\/#person$/);
    expect(person?.sameAs).toContain("https://github.com/Vivelis");
    expect(String(person?.image)).toMatch(/\/logo\.png$/);
  });

  it("uses a 1200x630 PNG as default social image", async () => {
    const { html } = await getPage("/");
    expect(html).toMatch(/<meta property="og:image" content="[^"]+\/og-image\.png">/);
    expect(html).toMatch(/<meta name="twitter:image" content="[^"]+\/og-image\.png">/);
    const png = readFileSync(join(import.meta.dirname, "../../public/og-image.png"));
    expect(png.subarray(1, 4).toString("ascii")).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });

  it.each(projectFiles)("describes the project on its page: $project.slug", async ({ project }) => {
    const { html } = await getPage(`/projects/${project.slug}`);
    const nodes = readJsonLd(html);
    const person = nodes.find((node) => node["@type"] === "Person");
    const work = nodes.find((node) => node["@type"] === "SoftwareSourceCode" || node["@type"] === "CreativeWork");
    expect(work, "project node").toBeDefined();
    expect(work?.name).toBe(project.fr.title);
    expect(work?.dateModified).toBe(project.updatedAt);
    expect(work?.[project.authorship === "contributor" ? "contributor" : "author"]).toMatchObject({
      "@id": person?.["@id"],
    });
    expect(work?.["@type"]).toBe(project.link.startsWith("#") ? "CreativeWork" : "SoftwareSourceCode");
  });
});
