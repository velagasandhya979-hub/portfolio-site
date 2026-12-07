import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/ui/action-link";
import { Band } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { SectionLabel } from "@/components/ui/section-label";
import { ProjectCard } from "@/components/work/project-card";
import { StackCard, StackList } from "@/components/work/stack";
import { projects } from "@/lib/projects";

/** The closing card of the stack: an invitation rather than a project. */
export function NextCard() {
  return (
    <article
      data-band="yellow"
      className="band flex min-h-[26rem] flex-col justify-between gap-12 overflow-hidden rounded-[2rem] p-7 sm:p-10 lg:p-14"
    >
      <p className="eyebrow">Next up</p>
      <h3 className="display-lg max-w-[14ch]">Your project could be next.</h3>
      <div>
        <p className="lead muted mb-8">
          Tell me what you&rsquo;re building and who it&rsquo;s for.
        </p>
        <ActionLink href="/contact" variant="solid">
          Start a project
        </ActionLink>
      </div>
    </article>
  );
}

export function SelectedWork() {
  return (
    <Band tone="paper" id="work" aria-labelledby="work-title">
      <div className="wrap py-24 sm:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel index="01">Selected work</SectionLabel>
            <Reveal as="h2" id="work-title" className="display-lg mt-8 max-w-[12ch]">
              Things I&rsquo;ve <Hl c="orange">built.</Hl>
            </Reveal>
          </div>
          <ActionLink href="/work" variant="ghost">
            All work
          </ActionLink>
        </div>

        <StackList total={projects.length + 1} className="mt-14 sm:mt-20">
          {projects.map((project, i) => (
            <StackCard key={project.slug} index={i}>
              <ProjectCard project={project} />
            </StackCard>
          ))}
          <StackCard index={projects.length}>
            <NextCard />
          </StackCard>
        </StackList>
      </div>
    </Band>
  );
}
