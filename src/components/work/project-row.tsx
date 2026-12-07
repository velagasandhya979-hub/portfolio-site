import Link from "next/link";
import { ParallaxLayer } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/ui/action-link";
import { isPlaceholder, ProjectVisual } from "@/components/work/project-visual";
import type { Project } from "@/lib/projects";

type ProjectRowProps = {
  project: Project;
  /** Which side the image sits on at large sizes. */
  side?: "left" | "right";
  priority?: boolean;
};

/**
 * One project as a large, open composition — a big visual and a short block
 * of text — rather than a boxed card.
 */
export function ProjectRow({ project, side = "left", priority = false }: ProjectRowProps) {
  const href = `/work/${project.slug}`;
  const imageLeft = side === "left";

  return (
    <article className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
      <Reveal
        variant="mask"
        className={`lg:col-span-8 ${imageLeft ? "" : "lg:order-2"}`}
      >
        {/* The text link below is the accessible one; this is a larger click target. */}
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          className="group relative block aspect-[16/10] overflow-hidden bg-abyss"
        >
          <ParallaxLayer className="h-full w-full" distance={5} scale={1.1}>
            <div className="h-full w-full transition-transform duration-[1200ms] ease-out-soft group-hover:scale-[1.03]">
              <ProjectVisual project={project} priority={priority} />
            </div>
          </ParallaxLayer>

          <span className="absolute left-5 top-5 font-mono text-xs text-pearl/80">
            {project.index}
          </span>
          {isPlaceholder(project) ? (
            <span className="absolute right-5 top-5 font-mono text-[0.625rem] uppercase tracking-[0.2em] text-smoke">
              Preview placeholder
            </span>
          ) : null}
        </Link>
      </Reveal>

      <div className={`lg:col-span-4 ${imageLeft ? "" : "lg:order-1"}`}>
        <Reveal delay={0.1}>
          <p className="eyebrow">
            <span className="text-ice">{project.index}</span>
            <span className="mx-3 text-silver/30">/</span>
            {project.category}
          </p>
          <h3 className="display-lg mt-6 text-pearl">
            <Link href={href} className="transition-colors duration-300 hover:text-ice-bright">
              {project.name}
            </Link>
          </h3>
          <p className="prose-copy mt-6 max-w-sm">{project.line}</p>
          <div className="mt-8">
            <ActionLink href={href} variant="line">
              View case study
            </ActionLink>
          </div>
        </Reveal>
      </div>
    </article>
  );
}
