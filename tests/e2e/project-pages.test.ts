import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, inject, it } from "vitest";
import { isRecord, readProjectFiles } from "../support/projects";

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
  const response = await fetch(`${baseUrl}${path}`, { headers: { accept: "text/html" } });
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
    expect(paths).not.toContain("/legal");
    expect(paths).not.toContain("/en/legal");
    for (const { project } of projectFiles) {
      expect(paths, project.slug).toContain(`/projects/${project.slug}`);
      expect(paths, project.slug).toContain(`/en/projects/${project.slug}`);
    }
    expect(locs.length).toBe(2 + projectFiles.length * 2);
  });

  it("uses the stored update date as lastmod", async () => {
    const { html: xml } = await getPage("/sitemap-pages.xml");
    const dates = new Set([...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1]));
    const expected = new Set(projectFiles.map(({ project }) => project.updatedAt));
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

describe("legal notice", () => {
  it.each([
    { path: "/legal", lang: "fr-FR" },
    { path: "/en/legal", lang: "en-US" },
  ])("is kept out of search results but its links are followed: $path", async ({ path, lang }) => {
    const { status, html } = await getPage(path);
    expect(status).toBe(200);
    const robots = [...html.matchAll(/<meta name="robots" content="([^"]*)"/g)].map((match) => match[1]);
    expect(robots).toEqual(["noindex, follow"]);
    expect(html).toContain(`lang="${lang}"`);
    expect(html).toMatch(/<meta property="og:title" content="[^"]+ \| Macéo Jalbert"/);
  });
});

describe("error page", () => {
  it.each([
    { path: "/does-not-exist", title: "Page introuvable", home: 'href="/"', lang: "fr-FR" },
    { path: "/en/does-not-exist", title: "Page not found", home: 'href="/en"', lang: "en-US" },
    { path: "/projects/does-not-exist", title: "Page introuvable", home: 'href="/"', lang: "fr-FR" },
    { path: "/en/projects/does-not-exist", title: "Page not found", home: 'href="/en"', lang: "en-US" },
  ])("answers a translated 404 with a link home: $path", async ({ path, title, home, lang }) => {
    const { status, html } = await getPage(path);
    expect(status).toBe(404);
    expect(html).toContain(`<title>${title} | Macéo Jalbert</title>`);
    expect(html).toMatch(new RegExp(`<h1[^>]*>${title}</h1>`));
    expect(html).toContain(`lang="${lang}"`);
    expect(html).toContain(home);
    const robots = [...html.matchAll(/<meta name="robots" content="([^"]*)"/g)].map((match) => match[1]);
    expect(robots).toEqual(["noindex, follow"]);
    expect(html).not.toContain('rel="canonical"');
  });

  it.each([
    { path: "/oups-introuvable", projectsHref: "/#projects", quips: ["déployé en prod un vendredi", "partie prendre un café", "Ça marche sur ma machine", "game jam ailleurs", "bug dans la matrice"] },
    { path: "/en/oops-missing", projectsHref: "/en#projects", quips: ["deployed to production on a Friday", "went out for coffee", "Works on my machine", "game jam somewhere else", "bug in the matrix"] },
  ])("shows the requested path in a terminal and one joke: $path", async ({ path, projectsHref, quips }) => {
    const { html } = await getPage(path);
    expect(html).toContain(`cd ${path}`);
    expect(html).toContain(`href="${projectsHref}"`);
    expect(quips.filter((quip) => html.includes(quip))).toHaveLength(1);
  });
});
