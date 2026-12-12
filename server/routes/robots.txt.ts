import { eventHandler, setHeader } from "h3";

export default eventHandler((event) => {
  setHeader(event, "content-type", "text/plain; charset=utf-8");

  return [
    "User-agent: *",
    "Allow: /",
    "",
    "# Zones techniques à ne pas indexer",
    "Disallow: /api/",
    "Disallow: /admin/",
    "Disallow: /preview/",
    "",
    `Sitemap: ${resolveSiteUrl(event)}/sitemap-pages.xml`,
    "",
  ].join("\n");
});
