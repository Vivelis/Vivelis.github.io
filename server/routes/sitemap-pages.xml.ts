import { queryCollection } from "@nuxt/content/server";
import { eventHandler, setHeader } from "h3";

export default eventHandler(async (event) => {
  const projects = await queryCollection(event, "projects").select("slug", "updatedAt").all();

  const homeLastmod =
    projects.length > 0 ? latestDate(projects.map((project) => project.updatedAt)) : undefined;
  const pages: SitemapPage[] = [
    { path: "/", lastmod: homeLastmod },
    ...projects.map((project) => ({
      path: `/projects/${project.slug}`,
      lastmod: project.updatedAt,
    })),
  ];

  setHeader(event, "content-type", "application/xml; charset=utf-8");
  return buildSitemapXml(resolveSiteUrl(event), pages);
});
