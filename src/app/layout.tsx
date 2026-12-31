import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { profile } from "@/content/profile";
import { siteDescription, siteTitle, siteUrl } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: `%s | ${profile.name}` },
  description: siteDescription,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: profile.github }],
  creator: profile.name,
  keywords: [
    "Nirmal Khadka",
    "Frontend Development Fellow",
    "frontend developer Nepal",
    "HTML",
    "CSS",
    "JavaScript",
    "React.js",
    "TypeScript",
    "React",
    "Next.js",
    "Figma design implementation",
    "Figma prototypes",
    "UI/UX design implementation",
    "frontend development",
    "responsive web design",
    "component-based architecture",
    "REST API integration",
    "mobile-friendly interfaces",
    "forms, search and filters",
    "dashboards and loading states",
    "Git and GitHub",
    "debugging and performance optimization",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: profile.name,
    title: siteTitle,
    description: siteDescription,
    firstName: "Nirmal",
    lastName: "Khadka",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: siteTitle, description: siteDescription },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0f1a1c",
  colorScheme: "dark",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  url: siteUrl,
  email: `mailto:${profile.email}`,
  image: `${siteUrl}${profile.photo}`,
  address: { "@type": "PostalAddress", addressLocality: "Lalitpur", addressCountry: "NP" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Nepal College of Information Technology" },
  knowsAbout: ["React", "TypeScript", "JavaScript", "Responsive web design", "REST APIs", "Playwright"],
  sameAs: [profile.github, profile.linkedin].filter(Boolean),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} antialiased`}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-gham focus:px-4 focus:py-2 focus:text-night"
        >
          Skip to content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </body>
    </html>
  );
}
