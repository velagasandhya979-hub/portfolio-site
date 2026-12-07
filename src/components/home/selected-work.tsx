import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/ui/action-link";
import { SectionLabel } from "@/components/ui/section-label";
import { ProjectRow } from "@/components/work/project-row";
import { projects } from "@/lib/projects";

export function SelectedWork() {
  return (
    <section className="py-28 sm:py-40">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Reveal>
              <SectionLabel index="02">Selected work</SectionLabel>
            </Reveal>
            <Reveal as="h2" delay={0.08} className="display-lg mt-10 text-pearl">
              Work, <em className="italic text-ice-bright">in focus.</em>
            </Reveal>
          </div>
          <Reveal delay={0.12}>
            <ActionLink href="/work" variant="line">
              All work
            </ActionLink>
          </Reveal>
        </div>

        <div className="mt-20 flex flex-col gap-28 sm:gap-40">
          {projects.map((project, i) => (
            <ProjectRow
              key={project.slug}
              project={project}
              side={i % 2 === 0 ? "left" : "right"}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
