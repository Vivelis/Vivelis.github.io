import { describe, expect, it } from "vitest";
import { getPage } from "../support/page";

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
