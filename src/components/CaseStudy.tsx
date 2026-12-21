import { flagship } from "@/content/profile";
import { TrackedLink } from "@/components/Tracking";

export function CaseStudy() {
  return (
    <section
      id={flagship.slug}
      className="relative border-b border-line/70 bg-ridge py-24 md:py-32"
      aria-labelledby="case-title"
    >
      <div className="shell">
        <p className="text-silt">
          Case study. {flagship.org}, {flagship.period}
        </p>
        <h2 id="case-title" className="display mt-4 text-gham">
          {flagship.name}
        </h2>
        <p className="mt-6 max-w-[40rem] text-[clamp(1.25rem,2.4vw,1.75rem)] font-medium leading-snug">
          {flagship.headline}
        </p>

        <div className="mt-14 grid gap-12 md:grid-cols-[1fr_1.15fr] md:gap-16">
          <div>
            <h3 className="text-lg font-semibold">The situation</h3>
            <p className="mt-3 max-w-[34rem] text-silt">{flagship.context}</p>
            <dl className="mt-10 grid max-w-[34rem] grid-cols-2 gap-x-8 gap-y-6">
              {flagship.facts.map((f) => (
                <div key={f.label} className="border-t border-line pt-3">
                  <dt className="text-[0.95rem] text-silt">{f.label}</dt>
                  <dd className="mt-1 font-semibold leading-snug">{f.value}</dd>
                </div>
              ))}
            </dl>
            {flagship.liveUrl && (
              <TrackedLink
                event="project_click"
                target_id={flagship.slug}
                href={flagship.liveUrl}
                target="_blank"
                rel="noopener"
                className="btn btn-primary mt-6"
              >
                Visit Super Krishak
              </TrackedLink>
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold">What I owned</h3>
            <ul className="mt-3 space-y-3">
              {flagship.role.map((r) => (
                <li key={r} className="flex gap-3">
                  <span className="mt-[0.7em] h-px w-4 shrink-0 bg-gham" aria-hidden />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <figure className="mt-20">
          <figcaption className="text-lg font-semibold">How a request travels</figcaption>
          <ol className="relative mt-8 grid gap-6 md:grid-cols-4 md:gap-4">
            <span
              className="flow-line absolute left-[1.1rem] top-2 h-[calc(100%-1rem)] w-px md:left-0 md:top-[1.1rem] md:h-px md:w-full"
              aria-hidden
            />
            {flagship.flow.map((step) => (
              <li key={step.label} className="relative flex gap-4 md:block">
                <span
                  className="flow-node relative z-10 grid size-9 shrink-0 place-items-center rounded-full border border-gham bg-ridge text-sm text-gham"
                  aria-hidden
                >
                  <span className="size-2 rounded-full bg-current" />
                </span>
                <span className="block md:mt-5">
                  <span className="block font-semibold">{step.label}</span>
                  <span className="block text-[0.95rem] text-silt">{step.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </figure>

      </div>
    </section>
  );
}
