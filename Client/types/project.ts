import type { StatusBadge, CardIntent } from "./common";

// ── Project (Development & Design) ───────────────────────────────────────────

export type ProjectCategory = "DEVELOPMENT" | "DESIGN";

export type ProjectStatus = "ACTIVE" | "COMPLETED" | "FEATURED" | "ARCHIVED";

export interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  techStack: string[];
  tags: string[];
  thumbnailUrl: string | null;
  images: string[];
  liveUrl: string | null;
  githubUrl: string | null;
  figmaUrl: string | null;
  behanceUrl: string | null;
  featured: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

/** Versi ringkas untuk card grid */
export interface ProjectCard
  extends Pick<
    Project,
    | "id"
    | "slug"
    | "title"
    | "description"
    | "category"
    | "status"
    | "techStack"
    | "tags"
    | "thumbnailUrl"
    | "featured"
    | "viewCount"
  > {}

/** Map ProjectStatus → StatusBadge untuk UI */
export function getProjectBadge(status: ProjectStatus): StatusBadge {
  const map: Record<ProjectStatus, StatusBadge> = {
    ACTIVE: "ACTIVE",
    COMPLETED: "COMPLETED",
    FEATURED: "FEATURED",
    ARCHIVED: "ARCHIVED",
  };
  return map[status];
}

/** Map ProjectCategory → CardIntent untuk UI */
export function getProjectIntent(category: ProjectCategory): CardIntent {
  return category === "DEVELOPMENT" ? "development" : "design";
}

// ── Report (Blog/Field Log) ───────────────────────────────────────────────────

export type ReportStatus = "RESOLVED" | "ONGOING";

export interface Report {
  id: string;
  slug: string;
  title: string;
  content: string; // Markdown
  excerpt: string | null;
  status: ReportStatus;
  tags: string[];
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReportCard
  extends Pick<
    Report,
    | "id"
    | "slug"
    | "title"
    | "excerpt"
    | "status"
    | "tags"
    | "viewCount"
    | "createdAt"
  > {}
