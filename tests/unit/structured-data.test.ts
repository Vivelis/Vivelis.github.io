import { describe, expect, it } from "vitest";
import type { Project } from "../../types/project";
import {
  buildPersonJsonLd,
  buildProjectJsonLd,
  getPersonId,
  serializeJsonLd,
} from "../../utils/structured-data";

const siteUrl = "https://example.com";

function buildProject(overrides: Partial<Project> = {}): Project {
  return {
    id: "projects/demo.json",
    slug: "demo",
    updatedAt: "2026-12-12",
    link: "https://github.com/Vivelis/demo",
    stack: ["Rust", "Docker"],
    en: { title: "Demo", description: "An English\ndescription", longDescription: ["L"] },
    fr: { title: "Démo", description: "Une description", longDescription: ["L"] },
    ...overrides,
  };
}

describe("buildPersonJsonLd", () => {
  const person = buildPersonJsonLd(siteUrl);

  it("exposes a stable identifier other nodes can reference", () => {
    expect(person["@id"]).toBe(getPersonId(siteUrl));
    expect(person["@id"]).toBe("https://example.com/#person");
  });

  it("lists the social profiles and a picture", () => {
    expect(person.sameAs).toEqual([
      "https://github.com/Vivelis",
      "https://www.linkedin.com/in/mac%C3%A9o-jalbert-200025222/",
    ]);
    expect(person.image).toBe("https://example.com/logo.png");
  });
});

describe("buildProjectJsonLd", () => {
  it("describes a project with a repository as SoftwareSourceCode", () => {
    const node = buildProjectJsonLd({
      project: buildProject(),
      locale: "en",
      siteUrl,
      pagePath: "/en/projects/demo",
    });
    expect(node["@type"]).toBe("SoftwareSourceCode");
    expect(node.codeRepository).toBe("https://github.com/Vivelis/demo");
    expect(node.name).toBe("Demo");
    expect(node.description).toBe("An English description");
    expect(node.url).toBe("https://example.com/en/projects/demo");
    expect(node.inLanguage).toBe("en-US");
    expect(node.dateModified).toBe("2026-12-12");
    expect(node.keywords).toEqual(["Rust", "Docker"]);
  });

  it("points the author to the site owner node", () => {
    const node = buildProjectJsonLd({
      project: buildProject(),
      locale: "fr",
      siteUrl,
      pagePath: "/projects/demo",
    });
    expect(node.author).toMatchObject({ "@type": "Person", "@id": getPersonId(siteUrl) });
    expect(node.inLanguage).toBe("fr-FR");
  });

  it("credits the owner as contributor on team projects", () => {
    const node = buildProjectJsonLd({
      project: buildProject({ authorship: "contributor" }),
      locale: "en",
      siteUrl,
      pagePath: "/en/projects/demo",
    });
    expect(node).not.toHaveProperty("author");
    expect(node.contributor).toMatchObject({ "@id": getPersonId(siteUrl) });
  });

  it("falls back to CreativeWork without a public repository", () => {
    const node = buildProjectJsonLd({
      project: buildProject({ link: "#homelab" }),
      locale: "fr",
      siteUrl,
      pagePath: "/projects/demo",
    });
    expect(node["@type"]).toBe("CreativeWork");
    expect(node).not.toHaveProperty("codeRepository");
  });

  it("only includes a raster image", () => {
    const withPng = buildProjectJsonLd({
      project: buildProject({ images: ["/p/a.png"] }),
      locale: "en",
      siteUrl,
      pagePath: "/en/projects/demo",
    });
    expect(withPng.image).toBe("https://example.com/p/a.png");

    const withSvg = buildProjectJsonLd({
      project: buildProject({ image: "/p/a.svg" }),
      locale: "en",
      siteUrl,
      pagePath: "/en/projects/demo",
    });
    expect(withSvg).not.toHaveProperty("image");
  });
});

describe("serializeJsonLd", () => {
  it("escapes characters that could close the script tag", () => {
    const serialized = serializeJsonLd({ name: "</script><b>" });
    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized)).toEqual({ name: "</script><b>" });
  });
});
