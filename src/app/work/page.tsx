import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { ContactCta } from "@/components/home/contact-cta";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { ProjectRow } from "@/components/work/project-row";
import { projects } from "@/lib/projects";

export const metadata: Metadata = pageMetadata({
  title: "Work",
  description:
    "Selected projects: Sandya Silks, an online saree boutique, and Chandra Estates, a real estate demo with an AI assistant.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Work"
        title="Selected work."
        intro="Websites designed and built end to end, both live today. Each case study shows real screens and describes only what was actually built."
      />

      <Section tone="base" aria-label="Projects" className="section-y" data-journey="browser">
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
