/**
 * Static profile content. Source of truth: Nirmal_Khadka_CV_updated.pdf
 * plus project and experience details maintained here.
 *
 * Projects and skills live in Supabase (see supabase/seed.sql) so they can be
 * edited without a redeploy; src/content/seed.ts mirrors them as a fallback.
 */

export const profile = {
  name: "Nirmal Khadka",
  shortName: "Nirmal",
  initials: "NK",
  role: "Frontend developer",
  location: "Lalitpur, Nepal",
  availability: "Open to frontend development opportunities",
  email: "n01739167@gmail.com",
  // Shown only when showPhone is true. Public pages get scraped; keep it off
  // unless you want calls from anyone who finds the site.
  phone: "+977 9826488632",
  showPhone: false,
  github: "https://github.com/Nirmalkhadka",
  // Leave empty to hide the link.
  linkedin: "https://www.linkedin.com/in/nirmal-khadka-8604792a6/",
  cvPath: "/cv/Nirmal_Khadka_CV.pdf",
  photo: "/nirmal.webp",
  coreSkills: ["HTML", "CSS", "JavaScript", "React.js", "Figma to UI", "REST APIs"],
  pitch:
    "Frontend developer focused on turning Figma designs and prototypes into responsive React interfaces, reusable components, API-connected flows, and clear navigation. Interested in practical digital tools for farmers, agribusinesses, cooperatives, and local service providers.",
  summary:
    "Software Engineering graduate (NCIT, 2025) with practical frontend experience using HTML, CSS, JavaScript, React, TypeScript, Next.js, responsive design, component-based architecture, Figma-to-UI implementation, and REST API integration. QA internship experience adds practical skill in debugging, defect reporting, and release validation.",
} as const;

export type ExperienceItem = {
  title: string;
  org: string;
  period: string;
  points: string[];
  links?: { label: string; href: string }[];
};

export const experience: ExperienceItem[] = [
  {
    title: "Project Management & QA Intern",
    org: "Amnil Technology",
    period: "Oct 2025 — Jan 2026",
    points: [
      "Wrote, ran and documented test cases on development and UAT environments",
      "Reported UI, functional and workflow defects in Jira and helped developers debug them",
      "Took part in sprint reviews and release validation",
    ],
  },
  {
    title: "Frontend Development Intern",
    org: "Sera Education Hub",
    period: "Aug 2025",
    points: [
      "Built and maintained responsive web platforms and integrated their APIs",
      "Improved performance and supported deployments of live systems",
    ],
    links: [
      { label: "sera.com.np", href: "https://sera.com.np" },
      { label: "training.sera.com.np", href: "https://training.sera.com.np" },
    ],
  },
  {
    title: "Bachelor of Software Engineering",
    org: "Nepal College of Information Technology",
    period: "2021 — 2025",
    points: ["GPA 3.15 / 4.0, Balkumari, Lalitpur"],
  },
];

export const recognition = [
  {
    year: 2024,
    title: "NCIT Inter-College Hackathon",
    detail: "Team lead. Built a payment gateway using blockchain technology.",
  },
  {
    year: 2023,
    title: "Kathmandu University TechSprint",
    detail: "Built a hand-sign detection AI model that improved on the prior baseline.",
  },
  {
    year: 2022,
    title: "UGC Entrepreneurship Challenge",
    detail: "Developed the business case and execution plan.",
  },
];
