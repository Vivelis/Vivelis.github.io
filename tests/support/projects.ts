import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { LocalizedProject, Project } from "../../types/project";

const projectsDirectory = join(import.meta.dirname, "../../content/projects");

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isLocalizedProject(value: unknown): value is LocalizedProject {
  return (
    isRecord(value) &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    isStringArray(value.longDescription)
  );
}

function isProject(value: unknown): value is Project {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.slug === "string" &&
    typeof value.updatedAt === "string" &&
    typeof value.link === "string" &&
    isStringArray(value.stack) &&
    isLocalizedProject(value.en) &&
    isLocalizedProject(value.fr)
  );
}

export interface ProjectFile {
  fileName: string;
  project: Project;
}

/**
 * Reads every project content file and checks its basic shape.
 * @returns The parsed projects with the name of the file they come from.
 * @throws Error when a file is not valid JSON or does not have the Project shape.
 */
export function readProjectFiles(): ProjectFile[] {
  return readdirSync(projectsDirectory)
    .filter((fileName) => fileName.endsWith(".json"))
    .sort()
    .map((fileName) => {
      const parsed: unknown = JSON.parse(readFileSync(join(projectsDirectory, fileName), "utf8"));
      if (!isProject(parsed)) {
        throw new Error(`${fileName} does not match the Project shape`);
      }
      return { fileName, project: parsed };
    });
}
