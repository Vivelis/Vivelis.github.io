import { describe, expect, it } from "vitest";
import { getPage } from "../support/page";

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
