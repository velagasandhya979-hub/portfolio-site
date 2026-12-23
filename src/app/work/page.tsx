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
    "Selected projects: Sandya Silks, an online saree boutique, plus demo sites for a real estate business, a gym and a dental clinic.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        label="Work"
        title="Selected work."
        intro="Websites designed and built end to end, all live today: one for a client, and demos that show what’s possible for other businesses. Each case study shows real screens and describes only what was actually built."
      />

      <Section tone="base" aria-label="Projects" className="section-y">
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
