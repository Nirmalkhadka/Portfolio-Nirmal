import { profile } from "@/content/profile";
import { MobileMenu } from "@/components/MobileMenu";
import { TrackedLink } from "@/components/Tracking";

const links = [
  { href: "#super-krishak", label: "Super Krishak" },
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-night/85 backdrop-blur-md">
      <nav className="shell flex h-16 items-center justify-between gap-6" aria-label="Main">
        <a href="#top" className="font-semibold tracking-tight">
          {profile.name}
        </a>
        <ul className="hidden items-center gap-7 text-[0.95rem] text-silt md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="transition-colors hover:text-husk">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <TrackedLink
            event="cv_download"
            target_id="nav"
            href={profile.cvPath}
            target="_blank"
            rel="noopener"
            className="btn btn-ghost !min-h-10 !px-4 text-sm"
          >
            View CV
          </TrackedLink>
          <MobileMenu links={links} email={profile.email} />
        </div>
      </nav>
    </header>
  );
}
