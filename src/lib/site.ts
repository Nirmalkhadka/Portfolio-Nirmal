import { profile } from "@/content/profile";

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const siteTitle = `${profile.name} | Frontend Development Fellow`;
export const siteDescription =
  "Frontend developer in Lalitpur, Nepal, focused on React, HTML, CSS, JavaScript, Figma-to-UI implementation, responsive web interfaces, REST API integration, and reusable components.";
