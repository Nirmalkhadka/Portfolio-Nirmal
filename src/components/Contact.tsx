import { profile } from "@/content/profile";
import { ContactForm } from "@/components/ContactForm";
import { TrackedLink } from "@/components/Tracking";

export function Contact() {
  return (
    <section id="contact" className="bg-ridge py-24 md:py-32" aria-labelledby="contact-title">
      <div className="shell grid gap-14 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div>
          <h2 id="contact-title" className="section-title">
            Hiring for frontend development?
          </h2>
          <p className="mt-5 max-w-[28rem] text-silt">
            Tell me about the role. I reply within two working days, usually sooner.
          </p>

          <dl className="mt-10 space-y-5">
            <div>
              <dt className="text-silt">Email</dt>
              <dd>
                <TrackedLink
                  event="contact_click"
                  target_id="contact-email"
                  href={`mailto:${profile.email}`}
                  className="link break-words text-[clamp(1.15rem,2.2vw,1.5rem)] font-semibold text-gham"
                >
                  {profile.email}
                </TrackedLink>
              </dd>
            </div>
            {profile.showPhone && (
              <div>
                <dt className="text-silt">Phone</dt>
                <dd>
                  <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="link">
                    {profile.phone}
                  </a>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-silt">Based in</dt>
              <dd>{profile.location}, open to remote</dd>
            </div>
            <div>
              <dt className="text-silt">Elsewhere</dt>
              <dd className="flex flex-wrap gap-x-5">
                <TrackedLink event="outbound_click" target_id="github" href={profile.github} target="_blank" rel="noopener" className="link">
                  GitHub
                </TrackedLink>
                {profile.linkedin && (
                  <TrackedLink event="outbound_click" target_id="linkedin" href={profile.linkedin} target="_blank" rel="noopener" className="link">
                    LinkedIn
                  </TrackedLink>
                )}
                <TrackedLink event="cv_download" target_id="contact" href={profile.cvPath} target="_blank" rel="noopener" className="link">
                  CV (PDF)
                </TrackedLink>
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-line bg-ridge-2/40 p-6 sm:p-8">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line/70 py-10 text-[0.95rem] text-silt">
      <div className="shell flex flex-wrap justify-between gap-4">
        <p>© 2026 {profile.name}</p>
        <p>Built with Next.js, Supabase and Three.js</p>
      </div>
    </footer>
  );
}
