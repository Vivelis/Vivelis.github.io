import { inject } from "vitest";

export const locales = [
  { code: "fr", prefix: "" },
  { code: "en", prefix: "/en" },
] as const;

/**
 * Gives the base URL of the site started by the e2e global setup.
 * @returns The base URL, without trailing slash.
 */
export function getBaseUrl(): string {
  return inject("baseUrl");
}

/**
 * Escapes text the way the server escapes it in HTML.
 * @param text - Raw text.
 * @returns The text with &, < and > replaced by entities.
 */
export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Requests a page the way a browser or a crawler does.
 * @param path - Path of the page, locale prefix included.
 * @returns The HTTP status and the HTML body.
 */
export async function getPage(path: string): Promise<{ status: number; html: string }> {
  const response = await fetch(`${getBaseUrl()}${path}`, { headers: { accept: "text/html" } });
  return { status: response.status, html: await response.text() };
}
