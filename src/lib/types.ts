export type ProjectCategory = "product" | "quality";

export type Project = {
  slug: string;
  title: string;
  summary: string;
  stack: string[];
  category: ProjectCategory;
  year: number;
  role: string | null;
  repo_url: string | null;
  live_url: string | null;
  featured: boolean;
  sort_order: number;
};

export type Skill = {
  name: string;
  group_name: string;
  sort_order: number;
};

export type SkillGroup = {
  name: string;
  skills: string[];
};

export const ANALYTICS_EVENTS = [
  "page_view",
  "project_click",
  "cv_download",
  "contact_click",
  "outbound_click",
] as const;

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number];
