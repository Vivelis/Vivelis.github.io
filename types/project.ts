export type SiteLocale = "fr" | "en";

export interface LocalizedProject {
  title: string;
  description: string;
  longDescription: string[];
}

export interface Project {
  id: string;
  slug: string;
  updatedAt: string;
  authorship?: "author" | "contributor" | null;
  order?: number | null;
  image?: string | null;
  images?: string[] | null;
  link: string;
  demo?: string | null;
  video?: string | null;
  uptimeStatus?: boolean | null;
  stack: string[];
  en: LocalizedProject;
  fr: LocalizedProject;
}
