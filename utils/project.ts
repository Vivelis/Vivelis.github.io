import type { Project, SiteLocale } from "../types/project";

const META_DESCRIPTION_MAX_LENGTH = 160;

/**
 * Tells whether a string is one of the locales supported by the site.
 * @param value - Any string, typically the active i18n locale code.
 * @returns True when the value is "fr" or "en".
 */
export function isSiteLocale(value: string): value is SiteLocale {
  return value === "fr" || value === "en";
}

/**
 * Turns free text into a single-line meta description.
 * @param text - Source text, possibly containing line breaks.
 * @param maxLength - Maximum length of the result, ellipsis included.
 * @returns The text with collapsed whitespace, truncated with an ellipsis if too long.
 */
export function toMetaDescription(
  text: string,
  maxLength: number = META_DESCRIPTION_MAX_LENGTH,
): string {
  const singleLine = text.replace(/\s+/g, " ").trim();
  if (singleLine.length <= maxLength) {
    return singleLine;
  }
  return `${singleLine.slice(0, maxLength - 1).trimEnd()}…`;
}

/**
 * Lists the images of a project, falling back to its single cover image.
 * @param project - The project to read images from.
 * @returns The image paths, empty when the project has none.
 */
export function getProjectImages(project: Project): string[] {
  if (project.images && project.images.length > 0) {
    return project.images;
  }
  return project.image ? [project.image] : [];
}

/**
 * Lists the real screenshots of a project, without its cover thumbnail.
 * @param project - The project to read images from.
 * @returns The screenshot paths, empty when the project only has a cover.
 */
export function getScreenshots(project: Project): string[] {
  return (project.images ?? []).filter((path) => path !== project.image);
}

/**
 * Tells whether a project link points outside the site (not an in-page anchor).
 * @param link - The link stored in the project content.
 * @returns True for absolute URLs, false for "#anchor" links.
 */
export function isExternalLink(link: string): boolean {
  return !link.startsWith("#");
}

/**
 * Picks an image usable as a social preview (SVG is not supported by most crawlers).
 * @param project - The project to read images from.
 * @returns The first raster image path, or undefined when there is none.
 */
export function getSocialImage(project: Project): string | undefined {
  return getProjectImages(project).find((path) => /\.(png|jpe?g|webp)$/i.test(path));
}
