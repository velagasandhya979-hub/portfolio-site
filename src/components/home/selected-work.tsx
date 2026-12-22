import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Section } from "@/components/ui/section";
import { ProjectRow } from "@/components/work/project-row";
import { projects } from "@/lib/projects";

export function SelectedWork() {
  return (
    <Section tone="alt" id="work" aria-labelledby="work-title" className="section-y" journey="browser" journeyClassName="mt-2 size-24 lg:mt-7 lg:size-52">
      <div className="wrap">
        <Reveal className="flex flex-col items-start gap-6">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2 id="work-title" className="title-lg mt-5 max-w-2xl">
              Designed, built and launched.
            </h2>
          </div>
          <Link
            href="/work"
            className="shrink-0 text-[0.95rem] font-semibold underline decoration-2 decoration-[var(--pixel)] underline-offset-[0.35em] hover:decoration-[var(--fg)]"
          >
            All work &rarr;
          </Link>
        </Reveal>

        <div className="mt-14 flex flex-col gap-20 sm:gap-24">
          {projects.map((project, i) => (
            <ProjectRow key={project.slug} project={project} flip={i % 2 === 1} />
          ))}
        </div>
      </div>
    </Section>
  );
}
