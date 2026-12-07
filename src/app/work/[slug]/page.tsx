import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ParallaxLayer } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/ui/action-link";
import { SectionLabel } from "@/components/ui/section-label";
import { isPlaceholder, ProjectVisual } from "@/components/work/project-visual";
import { getNextProject, getProject, projects } from "@/lib/projects";

// Known slugs are prerendered at build time. Any other slug reaches the page at
// request time and is turned into a 404 by notFound() below. (`dynamicParams`
// isn't available with Cache Components, which this project enables.)
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  return {
    title: project.name,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: { title: project.name, description: project.summary },
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const next = getNextProject(project.slug);

  // Only show meta that has actually been provided.
  const meta = [
    { label: "Category", value: project.category },
    project.status ? { label: "Status", value: project.status } : null,
    project.role ? { label: "Role", value: project.role } : null,
    project.year ? { label: "Year", value: project.year } : null,
  ].filter((item): item is { label: string; value: string } => item !== null);

  const hasDetail = Boolean(project.features?.length || project.stack?.length);

  return (
    <main id="main" className="flex-1">
      <header className="wrap pt-40 sm:pt-48">
        <p className="rise eyebrow">
          <Link href="/work" className="link-line">
            Work
          </Link>
          <span className="mx-3 text-silver/30">/</span>
          <span className="text-ice">{project.index}</span>
        </p>

        <h1 className="display-xl rise mt-10 text-pearl" style={{ "--d": "100ms" } as CSSProperties}>
          {project.name}
        </h1>
        <p
          className="rise mt-8 max-w-2xl font-display text-2xl italic leading-snug text-mist sm:text-3xl"
          style={{ "--d": "220ms" } as CSSProperties}
        >
          {project.line}
        </p>

        <dl
          className="rise mt-14 grid grid-cols-2 gap-x-8 gap-y-6 border-t hairline pt-8 sm:grid-cols-4"
          style={{ "--d": "340ms" } as CSSProperties}
        >
          {meta.map((item) => (
            <div key={item.label}>
              <dt className="eyebrow">{item.label}</dt>
              <dd className="mt-3 text-sm text-pearl">{item.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section className="wrap mt-16 sm:mt-24">
        <Reveal variant="mask">
          <div className="relative aspect-[16/9] overflow-hidden bg-abyss">
            <ParallaxLayer className="h-full w-full" distance={4} scale={1.08}>
              <ProjectVisual project={project} priority />
            </ParallaxLayer>
            {isPlaceholder(project) ? (
              <span className="absolute right-5 top-5 font-mono text-[0.625rem] uppercase tracking-[0.2em] text-smoke">
                Preview placeholder
              </span>
            ) : null}
          </div>
        </Reveal>
      </section>

      <section className="wrap grid gap-12 py-28 sm:py-40 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Reveal>
            <SectionLabel index="01">Overview</SectionLabel>
          </Reveal>
        </div>
        <div className="flex flex-col gap-6 lg:col-span-8">
          {project.overview?.map((paragraph, i) => (
            <Reveal key={i} as="p" delay={i * 0.08} className="font-display text-3xl leading-[1.2] tracking-[-0.015em] text-pearl sm:text-4xl">
              {paragraph}
            </Reveal>
          ))}
        </div>
      </section>

      {hasDetail ? (
        <section className="border-t hairline">
          <div className="wrap grid gap-12 py-28 sm:py-32 lg:grid-cols-12">
            {project.features?.length ? (
              <div className="lg:col-span-6">
                <Reveal>
                  <SectionLabel index="02">What was built</SectionLabel>
                </Reveal>
                <ul className="mt-10 flex flex-col">
                  {project.features.map((feature) => (
                    <Reveal as="li" key={feature} className="border-b hairline py-4 text-base text-mist first:border-t">
                      {feature}
                    </Reveal>
                  ))}
                </ul>
              </div>
            ) : null}
            {project.stack?.length ? (
              <div className="lg:col-span-5 lg:col-start-8">
                <Reveal>
                  <SectionLabel index="03">Technology</SectionLabel>
                </Reveal>
                <ul className="mt-10 flex flex-col gap-3">
                  {project.stack.map((tech) => (
                    <li key={tech} className="font-display text-2xl text-pearl">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : (
        <section className="border-t hairline">
          <div className="wrap py-16 sm:py-20">
            <p className="max-w-xl text-sm leading-relaxed text-smoke">
              The full case study — screenshots, features and technology — is
              being prepared and will be added here.
            </p>
          </div>
        </section>
      )}

      {project.liveUrl?.startsWith("https://") ? (
        <section className="wrap pb-20">
          <ActionLink href={project.liveUrl}>Visit the live site</ActionLink>
        </section>
      ) : null}

      <nav aria-label="Next project" className="border-t hairline">
        <Link
          href={`/work/${next.slug}`}
          className="group wrap flex flex-col gap-4 py-24 sm:py-32"
        >
          <span className="eyebrow">Next project</span>
          <span className="display-lg flex items-center justify-between gap-6 text-pearl transition-colors duration-300 group-hover:text-ice-bright">
            {next.name}
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-8 shrink-0 transition-transform duration-300 group-hover:translate-x-2 sm:size-12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 8h11M9 3.5 13.5 8 9 12.5" />
            </svg>
          </span>
        </Link>
      </nav>
    </main>
  );
}
