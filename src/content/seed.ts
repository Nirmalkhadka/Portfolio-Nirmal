import type { Project, Skill } from "@/lib/types";

/**
 * Fallback data used when Supabase is not configured or unreachable.
 * Keep in sync with supabase/seed.sql (that file is what production reads).
 */

export const seedProjects: Project[] = [
  {
    slug: "unifinder",
    title: "UniFinder",
    summary:
      "React frontend for students exploring universities abroad, with responsive pages, profile and recommendation flows, API requests, and user dashboards.",
    stack: ["React", "Bootstrap", "SCSS", "Axios", "EmailJS"],
    category: "product",
    year: 2025,
    role: "Frontend, end to end",
    repo_url: "https://github.com/Nirmalkhadka/Uni-Finder",
    live_url: "https://uni-finder-liart.vercel.app",
    featured: true,
    sort_order: 0,
  },
  {
    slug: "storefront",
    title: "Storefront",
    summary:
      "Next.js and TypeScript storefront with interactive search, filtering, sorting, pagination, server-rendered product details, and cart actions.",
    stack: ["Next.js", "TypeScript"],
    category: "product",
    year: 2025,
    role: "Solo",
    repo_url: "https://github.com/Nirmalkhadka/Storefront",
    live_url: "https://storefront-two-kappa.vercel.app",
    featured: false,
    sort_order: 1,
  },
];

const groups: Record<string, string[]> = {
  Frontend: ["React", "JavaScript", "TypeScript", "Next.js", "Responsive UI", "Bootstrap, SCSS"],
  "APIs & collaboration": ["REST APIs", "Axios", "Git", "GitHub"],
  "Testing & quality": ["Playwright", "Postman", "Jira", "Test cases", "UAT"],
};

export const seedSkills: Skill[] = Object.entries(groups).flatMap(([group_name, names], g) =>
  names.map((name, i) => ({ name, group_name, sort_order: g * 100 + i })),
);
