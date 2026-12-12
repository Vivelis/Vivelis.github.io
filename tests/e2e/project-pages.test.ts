import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, inject, it } from "vitest";
import { readProjectFiles } from "../support/projects";

const baseUrl = inject("baseUrl");
const projectFiles = readProjectFiles();
const locales = [
  { code: "fr", prefix: "" },
  { code: "en", prefix: "/en" },
] as const;

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function getPage(path: string): Promise<{ status: number; html: string }> {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, html: await response.text() };
}

describe.each(locales)("project pages ($code)", ({ code, prefix }) => {
  describe.each(projectFiles)("$project.slug", ({ project }) => {
    const path = `${prefix}/projects/${project.slug}`;
    const content = project[code];

    it("answers 200 with its own title and description", async () => {
      const { status, html } = await getPage(path);
      expect(status).toBe(200);
      expect(html).toContain(`<title>${escapeHtml(content.title)} | Macéo Jalbert</title>`);
      expect(html).toMatch(/<meta name="description" content="[^"]{20,}"/);
    });

    it("renders the title as h1 and the full description in the HTML", async () => {
      const { html } = await getPage(path);
      expect(html).toMatch(new RegExp(`<h1[^>]*>\\s*${escapeHtml(content.title).replace(/[()]/g, "\\$&")}\\s*</h1>`));
      expect(html).toContain(escapeHtml(content.longDescription[0]!).slice(0, 60));
    });

    it("shows the cover and the screenshots", async () => {
      const { html } = await getPage(path);
      expect(html).toContain(`src="${project.image}"`);
      for (const screenshot of project.images ?? []) {
        expect(html).toContain(`src="${screenshot}"`);
      }
    });

    it("declares a self canonical and both language alternates", async () => {
      const { html } = await getPage(path);
      expect(html).toMatch(new RegExp(`<link rel="canonical" href="[^"]+${path}">`));
      expect(html).toContain(`hreflang="fr"`);
      expect(html).toContain(`hreflang="en"`);
    });
  });

  it("links every project from the home page", async () => {
    const { html } = await getPage(prefix || "/");
    for (const { project } of projectFiles) {
      const linkCount = html.split(`href="${prefix}/projects/${project.slug}"`).length - 1;
      expect(linkCount, `${project.slug}: title link and "learn more" button`).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("Uptime Kuma status", () => {
  it.each(projectFiles)("is embedded only where the project asks for it: $project.slug", async ({ project }) => {
    const { html } = await getPage(`/projects/${project.slug}`);
    expect(html.includes("Homelab Status — Uptime Kuma")).toBe(project.uptimeStatus === true);
  });

  it("is linked from the homelab section of the home page", async () => {
    const { html } = await getPage("/");
    const homelabSection = html.slice(html.indexOf('class="homelab'));
    expect(homelabSection).toContain('href="/projects/homelab"');
  });

  it("is still embedded in the home page", async () => {
    const { html } = await getPage("/");
    expect(html).toContain("Homelab Status — Uptime Kuma");
  });
});

describe("sitemap and robots", () => {
  it("serves the sitemap with every page in both locales", async () => {
    const { status, html: xml } = await getPage("/sitemap-pages.xml");
    expect(status).toBe(200);
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? "");
    const paths = locs.map((loc) => new URL(loc).pathname);
    expect(paths).toContain("/");
    expect(paths).toContain("/en");
    expect(paths).toContain("/legal");
    expect(paths).toContain("/en/legal");
    for (const { project } of projectFiles) {
      expect(paths, project.slug).toContain(`/projects/${project.slug}`);
      expect(paths, project.slug).toContain(`/en/projects/${project.slug}`);
    }
    expect(locs.length).toBe(4 + projectFiles.length * 2);
  });

  it("uses the stored update date as lastmod", async () => {
    const { html: xml } = await getPage("/sitemap-pages.xml");
    const dates = new Set([...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1]));
    const expected = new Set(projectFiles.map(({ project }) => project.updatedAt));
    expected.add("2026-10-11");
    expect(dates).toEqual(expected);
  });

  it("redirects the former sitemap URL with a 301", async () => {
    const response = await fetch(`${baseUrl}/sitemap.xml`, { redirect: "manual" });
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("/sitemap-pages.xml");
  });

  it("announces the new sitemap in robots.txt and in the page head", async () => {
    const robots = await getPage("/robots.txt");
    expect(robots.html).toMatch(/^Sitemap: https?:\/\/[^/]+\/sitemap-pages\.xml$/m);
    const home = await getPage("/");
    expect(home.html).toContain('rel="sitemap" type="application/xml" href="/sitemap-pages.xml"');
  });

  it("links the sitemap from the footer in both locales", async () => {
    for (const prefix of ["", "/en"]) {
      const { html } = await getPage(prefix || "/");
      expect(html, prefix).toContain('<a href="/sitemap-pages.xml"');
    }
  });
});

function readJsonLd(html: string): Record<string, unknown>[] {
  return [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(
    (match) => JSON.parse(match[1] ?? "{}") as Record<string, unknown>,
  );
}

describe("structured data and social image", () => {
  it("describes the site owner on the home page", async () => {
    const { html } = await getPage("/");
    const person = readJsonLd(html).find((node) => node["@type"] === "Person");
    expect(person).toBeDefined();
    expect(String(person?.["@id"])).toMatch(/\/#person$/);
    expect(person?.sameAs).toContain("https://github.com/Vivelis");
    expect(String(person?.image)).toMatch(/\/og-image\.png$/);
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
    expect(work?.author).toMatchObject({ "@id": person?.["@id"] });
    expect(work?.["@type"]).toBe(project.link.startsWith("#") ? "CreativeWork" : "SoftwareSourceCode");
  });
});

describe("unknown project", () => {
  it("answers a real 404", async () => {
    const { status } = await getPage("/projects/does-not-exist");
    expect(status).toBe(404);
  });
});
