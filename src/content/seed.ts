import type { Project, Skill } from "@/lib/types";

/**
 * Fallback data used when Supabase is not configured or unreachable.
 * Keep in sync with supabase/seed.sql (that file is what production reads).
 */

export const seedProjects: Project[] = [
  {
    slug: "super-krishak",
    title: "Super Krishak",
    summary:
      "Gham Power's web platform for farmers. I lead the product and co-built it with one developer.",
    stack: ["TypeScript", "Django", "AWS"],
    category: "product",
    year: 2026,
    role: "Project lead & co-developer",
    repo_url: null,
    live_url: null,
    featured: true,
    sort_order: 0,
  },
  {
    slug: "medicheck-pro",
    title: "MediCheck Pro",
    summary:
      "Playwright framework that checks patient-claim data in SQLite against the web UI and files a Jira bug automatically when they disagree.",
    stack: ["TypeScript", "Playwright", "SQLite", "Jira REST API", "GitHub Actions"],
    category: "quality",
    year: 2026,
    role: "Solo",
    repo_url:
      "https://github.com/Nirmalkhadka/MediCheck-Pro-Automated-Healthcare-Data-Validation-E2E-Testing-Framework",
    live_url: null,
    featured: true,
    sort_order: 1,
  },
  {
    slug: "unifinder",
    title: "UniFinder",
    summary:
      "Helps Nepali students find universities abroad that fit their profile, with AI recommendations, peer consultations and an admin dashboard.",
    stack: ["React", "Bootstrap", "SCSS", "Axios", "EmailJS"],
    category: "product",
    year: 2025,
    role: "Frontend, end to end",
    repo_url: "https://github.com/Nirmalkhadka/Uni-Finder",
    live_url: "https://uni-finder-liart.vercel.app",
    featured: true,
    sort_order: 2,
  },
  {
    slug: "healthclaims-etl",
    title: "HealthClaims ETL Pipeline",
    summary:
      "Ingests raw insurance-claim CSVs, validates and transforms them, loads SQLite, and serves reports and a Streamlit dashboard.",
    stack: ["Python", "pandas", "SQLite", "Streamlit"],
    category: "quality",
    year: 2026,
    role: "Solo",
    repo_url: "https://github.com/Nirmalkhadka/healthclaims-etl-pipeline",
    live_url: null,
    featured: false,
    sort_order: 3,
  },
  {
    slug: "signup-flow-automation",
    title: "Signup flow automation",
    summary:
      "Playwright suite that completes a multi-step signup with OTP, file upload and login checks, with a published HTML report.",
    stack: ["Playwright", "Node.js"],
    category: "quality",
    year: 2026,
    role: "Solo",
    repo_url: "https://github.com/Nirmalkhadka/QA-TASK-VIRT",
    live_url: "https://nirmalkhadka.github.io/QA-TASK-VIRT/",
    featured: false,
    sort_order: 4,
  },
  {
    slug: "storefront",
    title: "Storefront",
    summary:
      "E-commerce catalogue with search, filters, sorting and pagination, split cleanly into server and client components.",
    stack: ["Next.js", "TypeScript"],
    category: "product",
    year: 2025,
    role: "Solo",
    repo_url: "https://github.com/Nirmalkhadka/Storefront",
    live_url: "https://storefront-two-kappa.vercel.app",
    featured: false,
    sort_order: 5,
  },
  {
    slug: "ev-station-finder",
    title: "EV Station Finder",
    summary:
      "Map of EV charging stations in Nepal with slot booking, so drivers stop queueing. Built with my team in sixth semester.",
    stack: ["Node.js", "Express", "MongoDB", "Leaflet"],
    category: "product",
    year: 2024,
    role: "Team project",
    repo_url: "https://github.com/Nirmalkhadka/EV-Station-Finder-Website",
    live_url: null,
    featured: false,
    sort_order: 6,
  },
  {
    slug: "selenium-signup-otp",
    title: "Signup automation with Selenium",
    summary: "Python script that runs a full signup and reads the OTP from Gmail over IMAP.",
    stack: ["Python", "Selenium", "IMAP"],
    category: "quality",
    year: 2025,
    role: "Solo",
    repo_url: "https://github.com/Nirmalkhadka/signup-automation-selenium",
    live_url: null,
    featured: false,
    sort_order: 7,
  },
];

const groups: Record<string, string[]> = {
  "Frontend": ["TypeScript", "JavaScript", "React", "Next.js", "Tailwind CSS", "Bootstrap"],
  "Backend & data": ["Django", "Node.js", "Express", "REST APIs", "Python", "SQL", "MongoDB"],
  "Cloud & delivery": ["AWS", "Vercel", "GitHub Actions", "Git"],
  "Quality": ["Playwright", "Selenium", "Postman", "Jira", "Test case design", "UAT"],
};

export const seedSkills: Skill[] = Object.entries(groups).flatMap(([group_name, names], g) =>
  names.map((name, i) => ({ name, group_name, sort_order: g * 100 + i })),
);
