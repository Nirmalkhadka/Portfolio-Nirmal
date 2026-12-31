import { TrackedLink } from "@/components/Tracking";
import { getProjects } from "@/lib/data";
import type { Project, ProjectCategory } from "@/lib/types";

const columns: { category: ProjectCategory; title: string; blurb: string }[] = [
  {
    category: "product",
    title: "Frontend projects",
    blurb: "Figma-to-UI implementation, responsive interfaces, API-driven user flows, and interactive product experiences.",
  },
];

function ProjectItem({ project }: { project: Project }) {
  const primary = project.live_url ?? project.repo_url;
  return (
    <li className="group relative border-t border-line py-7 transition-colors duration-200 hover:border-gham/70 focus-within:border-gham/70">
      <div className="flex items-baseline justify-between gap-4">
        <h4 className="text-[1.45rem] font-semibold leading-tight tracking-tight">
          {primary ? (
            <TrackedLink
              event="project_click"
              target_id={project.slug}
              href={primary}
              target="_blank"
              rel="noopener"
              // Stretched link: the whole item opens the primary destination.
              className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-gham"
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
        <p className="relative z-10 mt-3 flex w-fit gap-5 text-[0.95rem]">
          {project.live_url && (
            <TrackedLink
              event="project_click"
              target_id={project.slug}
              href={project.live_url}
              target="_blank"
              rel="noopener"
              className="link text-gham"
            >
              {/* A QA project's public page is its test report, not a product. */}
              {project.category === "quality" ? "Test report" : "Live site"}
              <span className="sr-only"> for {project.title}</span>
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
  const projects = await getProjects();

  return (
    <section id="work" className="border-b border-line/70 py-24 md:py-32" aria-labelledby="work-title">
      <div className="shell">
        <h2 id="work-title" className="section-title">
          Frontend development
          <br />
          in practice.
        </h2>
        <p className="mt-5 max-w-[36rem] text-silt">
          Responsive web and mobile-friendly interfaces, reusable components, API integration, maps, forms,
          search, filters, and user dashboards.
        </p>

        <div className="mt-16 grid gap-16 lg:grid-cols-1">
          {columns.map((col) => {
            const items = projects.filter((p) => p.category === col.category);
            if (!items.length) return null;
            return (
              <div key={col.category}>
                <div>
                  <h3 className="text-lg font-semibold">{col.title}</h3>
                  <p className="mt-1 max-w-[30rem] text-silt">{col.blurb}</p>
                </div>
                <ul className="mt-8 grid gap-x-16 lg:grid-cols-2">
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
