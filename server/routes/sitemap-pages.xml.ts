import { queryCollection } from "@nuxt/content/server";
import { eventHandler, setHeader } from "h3";

const LEGAL_PAGE_LASTMOD = "2026-10-11";

export default eventHandler(async (event) => {
  const projects = await queryCollection(event, "projects").select("slug", "updatedAt").all();

  const homeLastmod = latestDate(projects.map((project) => project.updatedAt));
  const pages: SitemapPage[] = [
    { path: "/", lastmod: homeLastmod },
    { path: "/legal", lastmod: LEGAL_PAGE_LASTMOD },
    ...projects.map((project) => ({
      path: `/projects/${project.slug}`,
      lastmod: project.updatedAt,
    })),
  ];

  setHeader(event, "content-type", "application/xml; charset=utf-8");
  return buildSitemapXml(resolveSiteUrl(event), pages);
});
