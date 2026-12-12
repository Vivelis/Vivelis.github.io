import { describe, expect, it } from "vitest";
import { getBaseUrl, getPage } from "../support/page";
import { readProjectFiles } from "../support/projects";

const projectFiles = readProjectFiles();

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
    const response = await fetch(`${getBaseUrl()}/sitemap.xml`, { redirect: "manual" });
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
