import { profile } from "@/content/profile";

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const siteTitle = `${profile.name} | Frontend Developer`;
export const siteDescription =
  "Frontend developer in Lalitpur, Nepal. React, TypeScript, responsive web interfaces, API integration, and quality assurance.";
