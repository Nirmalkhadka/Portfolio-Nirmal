import { profile } from "@/content/profile";

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const siteTitle = `${profile.name} | Full-stack developer & QA engineer`;
export const siteDescription =
  "Full-stack developer and QA engineer in Lalitpur, Nepal. Agri-Tech Coordinator at Gham Power, leading the Super Krishak platform (TypeScript, Django, AWS). TypeScript, React, Next.js, Django, Playwright.";
