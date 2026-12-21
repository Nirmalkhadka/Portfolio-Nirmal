import Image from "next/image";
import { flagship, profile } from "@/content/profile";
import { HeroVisual } from "@/components/hero/HeroVisual";
import { TrackedLink } from "@/components/Tracking";

export function Hero() {
  return (
    <section
      id="top"
      className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden"
      aria-labelledby="hero-name"
    >
      <HeroVisual />

      <div className="shell relative z-10 flex flex-1 flex-col justify-center pb-14 pt-10 md:pb-16 md:pt-16">
        <p className="rise flex items-center gap-3 text-[0.95rem] text-silt" style={{ "--i": 0 } as React.CSSProperties}>
          <Image
            src={profile.photo}
            alt={`Portrait of ${profile.name}`}
            width={40}
            height={40}
            priority
            className="size-10 rounded-full border border-line object-cover"
          />
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-gham shadow-[0_0_0_4px_rgb(244_178_62/0.18)]" aria-hidden />
            {profile.availability}
          </span>
        </p>

        <h1 id="hero-name" className="display rise mt-6" style={{ "--i": 1 } as React.CSSProperties}>
          Nirmal
          <br />
          Khadka
        </h1>

        <p
          className="rise mt-6 max-w-[34rem] text-[clamp(1.2rem,2.2vw,1.5rem)] font-medium leading-snug"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          {profile.role}. {profile.currentTitle} at {profile.currentCompany}.
        </p>
        <p className="rise mt-3 max-w-[34rem] text-silt" style={{ "--i": 3 } as React.CSSProperties}>
          {profile.pitch}
        </p>

        <div className="rise mt-8 flex flex-wrap gap-3" style={{ "--i": 4 } as React.CSSProperties}>
          <TrackedLink event="contact_click" target_id="hero-email" href={`mailto:${profile.email}`} className="btn btn-primary">
            Email me
          </TrackedLink>
          <TrackedLink
            event="cv_download"
            target_id="hero"
            href={profile.cvPath}
            download
            className="btn btn-ghost"
          >
            Download CV (PDF)
          </TrackedLink>
        </div>

        <ul
          className="rise mt-8 flex max-w-[36rem] flex-wrap gap-x-5 gap-y-1 text-[0.95rem] text-husk/85"
          style={{ "--i": 5 } as React.CSSProperties}
          aria-label="Core skills"
        >
          {profile.coreSkills.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>

      <a
        href={`#${flagship.slug}`}
        className="group relative z-10 block border-t border-line/70 bg-night/70 backdrop-blur-sm"
      >
        <div className="shell flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
          <span>
            <span className="text-silt">Flagship project: </span>
            <span className="font-semibold">{flagship.name}</span>
            <span className="text-silt">, {flagship.stack.filter((s) => s !== "Django REST APIs").join(", ")}</span>
          </span>
          <span className="text-gham transition-transform group-hover:translate-y-0.5">Read the case study</span>
        </div>
      </a>
    </section>
  );
}
