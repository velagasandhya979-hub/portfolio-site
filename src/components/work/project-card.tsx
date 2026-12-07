import Link from "next/link";
import type { Project } from "@/lib/projects";
import { isPlaceholder, ProjectVisual } from "@/components/work/project-visual";

/**
 * Case-study card. The project name is the one real link; a stretched
 * pseudo-element makes the whole card clickable without nesting links.
 */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <article
      data-band={project.tone}
      data-cursor="View"
      className="band relative grid min-h-[34rem] overflow-hidden rounded-[2rem] outline-offset-4 outline-[color:var(--ring)] has-[a:focus-visible]:outline-[3px] lg:grid-cols-2"
    >
      <div className="flex flex-col justify-between gap-12 p-7 sm:p-10 lg:p-14">
        <p className="eyebrow flex flex-wrap gap-x-3">
          <span>{project.index}</span>
          <span aria-hidden="true">/</span>
          <span>{project.category}</span>
        </p>

        <div>
          <h3 className="display-lg">
            <Link
              href={`/work/${project.slug}`}
              className="outline-none after:absolute after:inset-0 after:content-['']"
            >
              {project.name}
            </Link>
          </h3>
          <p className="lead muted mt-6">{project.line}</p>
        </div>

        <span
          aria-hidden="true"
          className="inline-flex w-fit items-center gap-3 rounded-full bg-ink py-3 pl-6 pr-3 text-[0.95rem] font-semibold text-paper"
        >
          View case study
          <span className="grid size-8 place-items-center rounded-full bg-paper/15">
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 8h10.5M9 4l4 4-4 4" />
            </svg>
          </span>
        </span>
      </div>

      <div className="relative min-h-72 lg:min-h-0">
        <ProjectVisual project={project} />
        {isPlaceholder(project) ? (
          <span className="absolute right-4 top-4 rounded-full bg-ink px-3 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-paper">
            Preview placeholder
          </span>
        ) : null}
      </div>
    </article>
  );
}
