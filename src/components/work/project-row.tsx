import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { BrowserFrame } from "@/components/ui/browser-frame";
import { isPlaceholder, ProjectVisual } from "@/components/work/project-visual";
import type { Project } from "@/lib/projects";

/**
 * One project: a browser-window preview beside its details. `flip` swaps the
 * sides on wide screens so a list of rows alternates.
 */
export function ProjectRow({
  project,
  flip = false,
  headingLevel = 3,
}: {
  project: Project;
  flip?: boolean;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
      <Reveal className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
        <Link
          href={`/work/${project.slug}`}
          aria-label={`${project.name}: view case study`}
          className="group block rounded-xl"
        >
          <div className="relative transition-transform duration-300 group-hover:-translate-y-1">
            <BrowserFrame>
              <ProjectVisual project={project} />
            </BrowserFrame>
            {isPlaceholder(project) ? (
              <span className="absolute bottom-3 right-3 rounded bg-navy px-2.5 py-1 font-mono text-[0.65rem] font-medium uppercase tracking-[0.1em] text-white">
                Concept placeholder
              </span>
            ) : null}
          </div>
        </Link>
      </Reveal>

      <Reveal delay={0.08} className={`lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
        <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-blue">
          {project.index} &middot; {project.category}
        </p>
        <Heading className="title-lg mt-4">{project.name}</Heading>
        <p className="prose-copy mt-4">{project.summary}</p>
        <Link
          href={`/work/${project.slug}`}
          className="mt-6 inline-block text-[0.95rem] font-bold text-blue underline-offset-4 hover:underline"
        >
          View case study<span className="sr-only">: {project.name}</span> &rarr;
        </Link>
      </Reveal>
    </article>
  );
}
