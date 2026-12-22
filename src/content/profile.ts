/**
 * Static profile content. Source of truth: Nirmal_Khadka_CV_updated.pdf
 * plus the Gham Power / Super Krishak role (not yet on the CV).
 *
 * Projects and skills live in Supabase (see supabase/seed.sql) so they can be
 * edited without a redeploy; src/content/seed.ts mirrors them as a fallback.
 */

export const profile = {
  name: "Nirmal Khadka",
  shortName: "Nirmal",
  initials: "NK",
  role: "Full-stack developer & QA engineer",
  currentTitle: "Agri-Tech Coordinator",
  currentCompany: "Gham Power",
  location: "Lalitpur, Nepal",
  availability: "Open to full-stack and QA roles",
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
  coreSkills: ["TypeScript", "React", "Next.js", "Django", "AWS", "Playwright"],
  pitch:
    "I build web products and make sure they hold up in production. Right now I lead Super Krishak at Gham Power, a platform for farmers built with TypeScript and Django on AWS.",
  summary:
    "Software Engineering graduate (NCIT, 2025) who works across the stack: shipping UI features, wiring APIs, deploying, then writing the test cases that keep it working. I care about data integrity and about software that reaches people outside the tech bubble, which is why I work in agri-tech.",
} as const;

export const flagship = {
  slug: "super-krishak",
  name: "Super Krishak",
  org: "Gham Power",
  period: "2026 — present",
  headline: "A web platform for Nepali farmers, taken from idea to production on AWS.",
  context:
    "Gham Power works with smallholder farmers across Nepal. Super Krishak is its web platform for them. I lead the product and co-built it with one developer, so I moved between planning, building and testing every week.",
  role: [
    "Led the project end to end: scope, priorities and release plan",
    "Turned field-team and farmer needs into features and acceptance criteria",
    "Co-built the TypeScript frontend and Django backend with our developer",
    "Ran QA and user acceptance testing before each release",
    "Managed deployment and hosting on AWS",
  ],
  stack: ["TypeScript", "Django", "Django REST APIs", "AWS"],
  facts: [
    { label: "My role", value: "Lead, developer and QA" },
    { label: "Team", value: "Me and one developer" },
    { label: "Built with", value: "TypeScript, Django REST APIs" },
    { label: "Hosted on", value: "AWS" },
  ],
  flow: [
    { label: "Farmers & field teams", detail: "Browser, mobile-first" },
    { label: "TypeScript frontend", detail: "Typed UI and API client" },
    { label: "Django backend", detail: "REST API, business logic, admin" },
    { label: "AWS", detail: "Hosting, database, storage" },
  ],
  // Add the public URL once you're happy to share it, e.g. "https://superkrishak.com"
  liveUrl: "",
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
    title: "Agri-Tech Coordinator",
    org: "Gham Power",
    period: "2026 — present",
    points: [
      "Lead the Super Krishak web platform and co-build it with a developer (TypeScript, Django, AWS)",
      "Bridge farmers, field teams and engineering: requirements, testing and releases",
    ],
  },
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
