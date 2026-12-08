import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Section } from "@/components/ui/section";
import { ProjectRow } from "@/components/work/project-row";
import { projects } from "@/lib/projects";

export function SelectedWork() {
  return (
    <Section tone="white" aria-labelledby="work-title" className="section-y">
      <div className="wrap">
        <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2 id="work-title" className="title-lg mt-4 max-w-xl">
              Websites designed and built end to end
            </h2>
          </div>
          <Link
            href="/work"
            className="text-[0.95rem] font-bold text-blue underline-offset-4 hover:underline"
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
