import type { Metadata } from "next";
import { ContactCta } from "@/components/home/contact-cta";
import { PageHeader } from "@/components/ui/page-header";
import { ProjectRow } from "@/components/work/project-row";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected projects by V.ABHIRAM: Sandya Silks, a handloom retail website, and Chandras Estates, a real estate website.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        index="03"
        label="Work"
        title={["Selected", <em key="w" className="italic text-ice-bright">work.</em>]}
        intro="Two projects, each presented with what it set out to do and how it was designed."
      />

      <section className="wrap pb-32 sm:pb-48">
        <div className="flex flex-col gap-28 sm:gap-40">
          {projects.map((project, i) => (
            <ProjectRow
              key={project.slug}
              project={project}
              side={i % 2 === 0 ? "left" : "right"}
              priority={i === 0}
            />
          ))}
        </div>
      </section>

      <ContactCta index="04" />
    </main>
  );
}
