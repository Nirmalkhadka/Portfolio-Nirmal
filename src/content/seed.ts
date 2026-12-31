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
      "React frontend for students exploring universities abroad, with responsive pages, profile and recommendation flows, API requests, consultations, and user-management dashboards.",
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
      "Next.js and TypeScript storefront with reusable components, interactive search, filtering, sorting, pagination, product details, loading skeletons, and cart actions.",
    stack: ["Next.js", "TypeScript", "React", "CSS", "Component architecture"],
    category: "product",
    year: 2025,
    role: "Solo",
    repo_url: "https://github.com/Nirmalkhadka/Storefront",
    live_url: "https://storefront-two-kappa.vercel.app",
    featured: false,
    sort_order: 0,
  },
  {
    slug: "ev-station-finder",
    title: "EV Slot Finder",
    summary:
      "Team-built responsive web app for finding EV charging stations on an interactive map, registering stations, and booking a charging slot.",
    stack: ["HTML", "CSS", "JavaScript", "Leaflet", "OpenStreetMap", "Node.js", "Express", "MongoDB"],
    category: "product",
    year: 2024,
    role: "Team project",
    repo_url: "https://github.com/Nirmalkhadka/EV-Station-Finder-Website",
    live_url: "https://ev-slot-finder.netlify.app/",
    featured: true,
    sort_order: 1,
  },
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
    sort_order: 2,
  },
];

const groups: Record<string, string[]> = {
  Frontend: ["HTML", "CSS", "JavaScript", "React", "TypeScript", "Next.js", "Responsive UI", "Reusable components"],
  "Design & integration": ["Figma-to-UI", "REST APIs", "Axios", "Forms", "Search & filtering", "Dashboards", "Loading states"],
  "Quality & collaboration": ["Git", "GitHub", "Debugging", "Playwright", "Postman", "Jira", "Test cases", "UAT"],
};

export const seedSkills: Skill[] = Object.entries(groups).flatMap(([group_name, names], g) =>
  names.map((name, i) => ({ name, group_name, sort_order: g * 100 + i })),
);
