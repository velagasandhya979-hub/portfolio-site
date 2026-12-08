import type { Metadata } from "next";
import { ContactCta } from "@/components/home/contact-cta";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { ProjectRow } from "@/components/work/project-row";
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
        title="Selected work."
        intro="Websites designed and built end to end. Each case study describes what was actually made."
      />

      <Section tone="white" aria-label="Projects" className="section-y">
        <div className="wrap flex flex-col gap-20 sm:gap-24">
          {projects.map((project, i) => (
            <ProjectRow key={project.slug} project={project} flip={i % 2 === 1} headingLevel={2} />
          ))}
        </div>
      </Section>

      <ContactCta />
    </main>
  );
}
