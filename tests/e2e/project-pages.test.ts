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

describe("unknown project", () => {
  it("answers a real 404", async () => {
    const { status } = await getPage("/projects/does-not-exist");
    expect(status).toBe(404);
  });
});
