import type { Project, SiteLocale } from "../types/project";
import { getSocialImage, isExternalLink, toMetaDescription } from "./project";

const PERSON_NAME = "Macéo Jalbert";
const PROFILE_URLS = [
  "https://github.com/Vivelis",
  "https://www.linkedin.com/in/mac%C3%A9o-jalbert-200025222/",
];
const PERSON_TOPICS = [
  "Web development",
  "JavaScript",
  "Nuxt",
  "Vue",
  "Computer science",
  "Technology",
  "UX and product design",
];
const JSON_LD_LANGUAGES: Record<SiteLocale, string> = { fr: "fr-FR", en: "en-US" };

type JsonLd = Record<string, unknown>;

/**
 * Builds the identifier shared by every JSON-LD block that refers to the site owner.
 * @param siteUrl - Absolute site URL, without trailing slash.
 * @returns The Person node identifier.
 */
export function getPersonId(siteUrl: string): string {
  return `${siteUrl}/#person`;
}

/**
 * Builds the JSON-LD description of the site owner.
 * @param siteUrl - Absolute site URL, without trailing slash.
 * @returns The Person node, with its social profiles and picture.
 */
export function buildPersonJsonLd(siteUrl: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": getPersonId(siteUrl),
    name: PERSON_NAME,
    url: siteUrl,
    image: `${siteUrl}/og-image.png`,
    jobTitle: "Developer / Student in Computer Science",
    description:
      "Étudiant en informatique et développeur passionné par la création de projets web innovants, les technologies modernes et les solutions créatives.",
    knowsAbout: PERSON_TOPICS,
    sameAs: PROFILE_URLS,
  };
}

export interface ProjectJsonLdOptions {
  project: Project;
  locale: SiteLocale;
  siteUrl: string;
  /** Path of the project page, locale prefix included. */
  pagePath: string;
}

/**
 * Builds the JSON-LD description of a project page.
 * @param options - The project, the page locale, the site URL and the page path.
 * @returns A SoftwareSourceCode node when the project has a public repository, otherwise a CreativeWork node.
 */
export function buildProjectJsonLd(options: ProjectJsonLdOptions): JsonLd {
  const { project, locale, siteUrl, pagePath } = options;
  const content = project[locale];
  const socialImage = getSocialImage(project);
  const hasRepository = isExternalLink(project.link);

  return {
    "@context": "https://schema.org",
    "@type": hasRepository ? "SoftwareSourceCode" : "CreativeWork",
    name: content.title,
    description: toMetaDescription(content.description),
    url: `${siteUrl}${pagePath}`,
    inLanguage: JSON_LD_LANGUAGES[locale],
    dateModified: project.updatedAt,
    keywords: project.stack,
    author: { "@type": "Person", "@id": getPersonId(siteUrl), name: PERSON_NAME },
    ...(hasRepository ? { codeRepository: project.link } : {}),
    ...(socialImage ? { image: `${siteUrl}${socialImage}` } : {}),
  };
}

/**
 * Serializes a JSON-LD node so it can be safely inlined in a script tag.
 * @param node - The JSON-LD node.
 * @returns The JSON string, with "<" escaped to prevent closing the script tag.
 */
export function serializeJsonLd(node: JsonLd): string {
  return JSON.stringify(node).replace(/</g, "\\u003c");
}
