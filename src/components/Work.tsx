import { flagship } from "@/content/profile";
import { TrackedLink } from "@/components/Tracking";
import { getProjects } from "@/lib/data";
import type { Project, ProjectCategory } from "@/lib/types";

const columns: { category: ProjectCategory; title: string; blurb: string }[] = [
  {
    category: "product",
    title: "Building products",
    blurb: "Web apps I designed, built and deployed.",
  },
  {
    category: "quality",
    title: "Quality & data",
    blurb: "Test automation and data pipelines that catch problems before users do.",
  },
];

function ProjectItem({ project }: { project: Project }) {
  const primary = project.live_url ?? project.repo_url;
  return (
    <li className="group border-t border-line py-7 first:border-t-0 first:pt-0">
      <div className="flex items-baseline justify-between gap-4">
        <h4 className="text-[1.45rem] font-semibold leading-tight tracking-tight">
          {primary ? (
            <TrackedLink
              event="project_click"
              target_id={project.slug}
              href={primary}
              target="_blank"
              rel="noopener"
              className="transition-colors hover:text-gham"
            >
              {project.title}
            </TrackedLink>
          ) : (
            project.title
          )}
        </h4>
        <span className="shrink-0 text-sm tabular-nums text-silt">{project.year}</span>
      </div>
      <p className="mt-2 max-w-[38rem] text-silt">{project.summary}</p>
      <p className="mt-3 text-[0.95rem] text-husk/85">{project.stack.join(", ")}</p>
      {(project.live_url || project.repo_url) && (
        <p className="mt-3 flex gap-5 text-[0.95rem]">
          {project.live_url && (
            <TrackedLink
              event="project_click"
              target_id={project.slug}
              href={project.live_url}
              target="_blank"
              rel="noopener"
              className="link text-gham"
            >
              Live site<span className="sr-only"> for {project.title}</span>
            </TrackedLink>
          )}
          {project.repo_url && (
            <TrackedLink
              event="project_click"
              target_id={project.slug}
              href={project.repo_url}
              target="_blank"
              rel="noopener"
              className="link text-water"
            >
              Source code<span className="sr-only"> for {project.title}</span>
            </TrackedLink>
          )}
        </p>
      )}
    </li>
  );
}

export async function Work() {
  const projects = (await getProjects()).filter((p) => p.slug !== flagship.slug);

  return (
    <section id="work" className="border-b border-line/70 py-24 md:py-32" aria-labelledby="work-title">
      <div className="shell">
        <h2 id="work-title" className="section-title max-w-[14ch]">
          I build it, then I try to break it.
        </h2>
        <p className="mt-5 max-w-[36rem] text-silt">
          Half my work ships features. The other half proves they hold up: automated tests, data checks
          and release validation.
        </p>

        <div className="mt-16 grid gap-16 lg:grid-cols-2 lg:gap-20">
          {columns.map((col) => {
            const items = projects.filter((p) => p.category === col.category);
            if (!items.length) return null;
            return (
              <div key={col.category}>
                <h3 className="text-lg font-semibold">{col.title}</h3>
                <p className="mt-1 text-silt">{col.blurb}</p>
                <ul className="mt-8">
                  {items.map((p) => (
                    <ProjectItem key={p.slug} project={p} />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
