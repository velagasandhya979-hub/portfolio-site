import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/motion/reveal";
import { BrowserFrame } from "@/components/ui/browser-frame";
import { ButtonLink } from "@/components/ui/button-link";
import { Section } from "@/components/ui/section";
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

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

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
      <Section tone="mist" className="border-b rule">
        <header className="wrap pb-14 pt-14 sm:pb-20 sm:pt-20">
          <p className="eyebrow rise flex items-center gap-3">
            <Link href="/work" className="underline-offset-4 hover:underline">
              Work
            </Link>
            <span aria-hidden="true">/</span>
            <span>{project.index}</span>
          </p>

          <h1 className="title-xl rise mt-5" style={delay(80)}>
            {project.name}
          </h1>
          <p className="lead rise mt-6" style={delay(160)}>
            {project.line}
          </p>

          <dl
            className="rise mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t rule pt-8 sm:grid-cols-4"
            style={delay(240)}
          >
            {meta.map((item) => (
              <div key={item.label}>
                <dt className="eyebrow">{item.label}</dt>
                <dd className="mt-2 text-base font-bold">{item.value}</dd>
              </div>
            ))}
          </dl>
        </header>
      </Section>

      <Section tone="white" className="pt-14 sm:pt-20">
        <div className="wrap">
          <Reveal>
            <div className="relative">
              <BrowserFrame>
                <ProjectVisual project={project} priority />
              </BrowserFrame>
              {isPlaceholder(project) ? (
                <span className="absolute bottom-3 right-3 rounded bg-navy px-2.5 py-1 font-mono text-[0.65rem] font-medium uppercase tracking-[0.1em] text-white">
                  Concept placeholder
                </span>
              ) : null}
            </div>
          </Reveal>
        </div>

        <div className="wrap grid gap-8 section-y lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="eyebrow">Overview</p>
          </div>
          <div className="flex flex-col gap-5 lg:col-span-8">
            {project.overview?.map((paragraph, i) => (
              <Reveal
                key={i}
                as="p"
                delay={i * 0.08}
                className="text-[clamp(1.25rem,1.1rem+0.7vw,1.625rem)] font-semibold leading-[1.45] tracking-tight"
              >
                {paragraph}
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {hasDetail ? (
        <Section tone="mist" className="section-y">
          <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
            {project.features?.length ? (
              <div className="lg:col-span-6">
                <p className="eyebrow">What was built</p>
                <ul className="mt-6 border-t rule">
                  {project.features.map((feature) => (
                    <Reveal as="li" key={feature} className="border-b py-4 text-base font-medium rule">
                      {feature}
                    </Reveal>
                  ))}
                </ul>
              </div>
            ) : null}
            {project.stack?.length ? (
              <div className="lg:col-span-5 lg:col-start-8">
                <p className="eyebrow">Technology</p>
                <ul className="mt-6 flex flex-wrap gap-2.5">
                  {project.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md border border-line bg-white px-3.5 py-2 text-sm font-semibold"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </Section>
      ) : (
        <Section tone="mist" className="py-10">
          <div className="wrap">
            <p className="muted max-w-xl border-l-2 border-blue pl-5 text-base leading-relaxed">
              The full case study — screenshots, features and technology — is
              being prepared and will be added here.
            </p>
          </div>
        </Section>
      )}

      {project.liveUrl?.startsWith("https://") ? (
        <Section tone="white" className="py-10">
          <div className="wrap">
            <ButtonLink href={project.liveUrl} arrow>
              Visit the live site
            </ButtonLink>
          </div>
        </Section>
      ) : null}

      <nav aria-label="Next project">
        <Section tone="mist" className="border-t rule">
          <Link
            href={`/work/${next.slug}`}
            className="group wrap flex items-center justify-between gap-6 py-14 sm:py-20"
          >
            <span>
              <span className="eyebrow block">Next project</span>
              <span className="title-lg mt-3 block">{next.name}</span>
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-8 shrink-0 transition-transform duration-200 group-hover:translate-x-1 sm:size-10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2.5 8h10.5M9 4l4 4-4 4" />
            </svg>
          </Link>
        </Section>
      </nav>
    </main>
  );
}
