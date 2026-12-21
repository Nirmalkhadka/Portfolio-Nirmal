import { experience, recognition } from "@/content/profile";
import { getSkillGroups } from "@/lib/data";

export async function Experience() {
  const skillGroups = await getSkillGroups();

  return (
    <section id="experience" className="border-b border-line/70 py-24 md:py-32" aria-labelledby="exp-title">
      <div className="shell grid gap-16 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
        <div>
          <h2 id="exp-title" className="section-title">
            Experience
          </h2>
          <ol className="relative mt-12">
            <span className="absolute left-[5px] top-2 bottom-2 w-px bg-line" aria-hidden />
            <span className="rail-fill absolute left-[5px] top-2 bottom-2 w-px bg-gham" aria-hidden />
            {experience.map((item) => (
              <li key={`${item.org}-${item.title}`} className="relative pb-12 pl-10 last:pb-0">
                <span className="absolute left-0 top-[0.45rem] size-[11px] rounded-full border-2 border-gham bg-night" aria-hidden />
                <p className="text-[0.95rem] tabular-nums text-silt">{item.period}</p>
                <h3 className="mt-1 text-[1.35rem] font-semibold leading-tight tracking-tight">{item.title}</h3>
                <p className="text-water">{item.org}</p>
                <ul className="mt-3 space-y-1.5 text-silt">
                  {item.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                {item.links && (
                  <p className="mt-3 flex flex-wrap gap-x-5 text-[0.95rem]">
                    {item.links.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noopener" className="link">
                        {l.label}
                      </a>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-16">
          <div>
            <h2 className="text-[1.6rem] font-semibold tracking-tight">Skills</h2>
            <dl className="mt-6 space-y-6">
              {skillGroups.map((g) => (
                <div key={g.name}>
                  <dt className="font-semibold">{g.name}</dt>
                  <dd className="mt-1 text-silt">{g.skills.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h2 className="text-[1.6rem] font-semibold tracking-tight">Hackathons and challenges</h2>
            <ul className="mt-6 space-y-5">
              {recognition.map((r) => (
                <li key={r.title} className="grid grid-cols-[3.5rem_1fr] gap-3">
                  <span className="tabular-nums text-silt">{r.year}</span>
                  <span>
                    <span className="block font-semibold">{r.title}</span>
                    <span className="block text-silt">{r.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
