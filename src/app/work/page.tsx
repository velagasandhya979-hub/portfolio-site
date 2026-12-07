import type { Metadata } from "next";
import { ContactCta } from "@/components/home/contact-cta";
import { NextCard } from "@/components/home/selected-work";
import { Band } from "@/components/ui/band";
import { Hl } from "@/components/ui/highlight";
import { PageHeader } from "@/components/ui/page-header";
import { SectionLabel } from "@/components/ui/section-label";
import { ProjectCard } from "@/components/work/project-card";
import { ProjectIndex } from "@/components/work/project-index";
import { StackCard, StackList } from "@/components/work/stack";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected website projects: Sandya Silks, a handloom retail site, and Chandras Estates, a real estate site.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Work"
        tone="orange"
        title={
          <>
            Selected <Hl c="ink">work.</Hl>
          </>
        }
        intro="Websites designed and built end to end. Each case study describes what was actually made."
      />

      <Band tone="paper" aria-labelledby="index-title">
        <div className="wrap py-24 sm:py-32">
          <SectionLabel index="01">Index</SectionLabel>
          <h2 id="index-title" className="sr-only">
            All projects
          </h2>
          <div className="mt-10">
            <ProjectIndex />
          </div>

          <StackList total={projects.length + 1} className="mt-24 sm:mt-32">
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

      <ContactCta />
    </main>
  );
}
