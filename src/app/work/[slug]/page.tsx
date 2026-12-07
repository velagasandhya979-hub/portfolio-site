import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ParallaxLayer } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { ActionLink } from "@/components/ui/action-link";
import { Band } from "@/components/ui/band";
import { SectionLabel } from "@/components/ui/section-label";
import { Sticker } from "@/components/ui/sticker";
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
      <Band tone={project.tone} className="overflow-hidden">
        <header className="wrap relative pb-16 pt-36 sm:pb-24 sm:pt-44">
          <p className="eyebrow rise flex items-center gap-3">
            <Link href="/work" className="link-line">
              Work
            </Link>
            <span aria-hidden="true">/</span>
            <span>{project.index}</span>
          </p>

          <h1 className="display-xl rise mt-8" style={{ "--d": "100ms" } as CSSProperties}>
            {project.name}
          </h1>
          <p className="lead muted rise mt-8" style={{ "--d": "220ms" } as CSSProperties}>
            {project.line}
          </p>

          <dl
            className="rise mt-14 grid grid-cols-2 gap-x-8 gap-y-6 border-t pt-8 rule sm:grid-cols-4"
            style={{ "--d": "340ms" } as CSSProperties}
          >
            {meta.map((item) => (
              <div key={item.label}>
                <dt className="eyebrow">{item.label}</dt>
                <dd className="mt-3 text-base font-semibold">{item.value}</dd>
              </div>
            ))}
          </dl>

          <Sticker
            shape="burst"
            className="spin-slow pop pointer-events-none absolute right-[5%] top-28 hidden size-32 text-ink md:block xl:size-48"
          />
        </header>
      </Band>

      <Band tone="paper">
        <section className="wrap pt-16 sm:pt-24">
          <Reveal variant="mask">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] bg-paper-deep">
              <ParallaxLayer className="h-full w-full" distance={4} scale={1.08}>
                <ProjectVisual project={project} priority />
              </ParallaxLayer>
              {isPlaceholder(project) ? (
                <span className="absolute right-5 top-5 rounded-full bg-ink px-3 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-paper">
                  Preview placeholder
                </span>
              ) : null}
            </div>
          </Reveal>
        </section>

        <section className="wrap grid gap-12 py-24 sm:py-32 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionLabel index="01">Overview</SectionLabel>
          </div>
          <div className="flex flex-col gap-6 lg:col-span-8">
            {project.overview?.map((paragraph, i) => (
              <Reveal
                key={i}
                as="p"
                delay={i * 0.08}
                className="font-display text-[clamp(1.6rem,3.2vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.03em]"
              >
                {paragraph}
              </Reveal>
            ))}
          </div>
        </section>
      </Band>

      {hasDetail ? (
        <Band tone="green">
          <div className="wrap grid gap-12 py-24 sm:py-32 lg:grid-cols-12">
            {project.features?.length ? (
              <div className="lg:col-span-6">
                <SectionLabel index="02">What was built</SectionLabel>
                <ul className="mt-10 border-t rule">
                  {project.features.map((feature) => (
                    <Reveal as="li" key={feature} className="border-b py-4 text-lg font-medium rule">
                      {feature}
                    </Reveal>
                  ))}
                </ul>
              </div>
            ) : null}
            {project.stack?.length ? (
              <div className="lg:col-span-5 lg:col-start-8">
                <SectionLabel index="03">Technology</SectionLabel>
                <ul className="mt-10 flex flex-wrap gap-2.5">
                  {project.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full border-2 border-[var(--fg)] px-4 py-2 text-sm font-semibold"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </Band>
      ) : (
        <Band tone="paper">
          <div className="wrap pb-20">
            <p className="muted max-w-xl border-l-4 pl-6 text-base leading-relaxed [border-color:var(--fg)]">
              The full case study — screenshots, features and technology — is
              being prepared and will be added here.
            </p>
          </div>
        </Band>
      )}

      {project.liveUrl?.startsWith("https://") ? (
        <Band tone="paper">
          <div className="wrap pb-20">
            <ActionLink href={project.liveUrl} variant="solid">
              Visit the live site
            </ActionLink>
          </div>
        </Band>
      ) : null}

      <nav aria-label="Next project">
        <Band tone={next.tone}>
          <Link
            href={`/work/${next.slug}`}
            data-cursor="Next"
            className="group wrap flex flex-col gap-4 py-24 sm:py-32"
          >
            <span className="eyebrow">Next project</span>
            <span className="display-lg flex items-center justify-between gap-6">
              {next.name}
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-10 shrink-0 transition-transform duration-500 group-hover:-rotate-45 sm:size-16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2.5 8h10.5M9 4l4 4-4 4" />
              </svg>
            </span>
          </Link>
        </Band>
      </nav>
    </main>
  );
}
