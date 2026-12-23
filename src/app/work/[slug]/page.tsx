import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactCta } from "@/components/home/contact-cta";
import { Depth } from "@/components/motion/depth";
import { Reveal } from "@/components/motion/reveal";
import { BrowserFrame } from "@/components/ui/browser-frame";
import { ButtonLink } from "@/components/ui/button-link";
import { CheckList } from "@/components/ui/check-list";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { Section } from "@/components/ui/section";
import { ShotImage } from "@/components/work/shot-image";
import { getNextProject, getProject, projects, type Shot } from "@/lib/projects";

// Only the known slugs exist: each is prerendered at build time and any other
// /work/<slug> is a real 404 (also on GitHub Pages, which serves 404.html).
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  return pageMetadata({
    title: `${project.name}: case study`,
    description: project.summary,
    path: `/work/${project.slug}`,
  });
}

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const isPhone = (shot: Shot) => shot.height > shot.width;

function Figure({ shot, sizes, className = "" }: { shot: Shot; sizes: string; className?: string }) {
  const phone = isPhone(shot);
  return (
    <figure className={className}>
      {phone ? (
        <PhoneFrame className="mx-auto w-full max-w-[17rem]">
          <ShotImage shot={shot} sizes="272px" />
        </PhoneFrame>
      ) : (
        <BrowserFrame>
          <ShotImage shot={shot} sizes={sizes} />
        </BrowserFrame>
      )}
      <figcaption className={`mt-4 font-mono text-xs font-medium uppercase tracking-[0.1em] muted ${phone ? "text-center" : ""}`}>
        {shot.caption}
      </figcaption>
    </figure>
  );
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const next = getNextProject(project.slug);
  const desktops = project.gallery.filter((shot) => !isPhone(shot));
  const phones = project.gallery.filter(isPhone);

  const meta = [
    { label: "Type", value: project.kind },
    { label: "Category", value: project.category },
    { label: "Status", value: project.status },
    { label: "Role", value: project.role },
    { label: "Year", value: project.year },
  ];

  return (
    <main id="main" className="flex-1">
      <Section tone="alt" className="border-b rule">
        <header className="wrap pb-14 pt-14 sm:pb-16 sm:pt-20">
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

          <div className="rise mt-9 flex flex-wrap gap-3" style={delay(220)}>
            <ButtonLink href={project.liveUrl} arrow>
              Visit the live site
            </ButtonLink>
            <ButtonLink href={`/contact?package=${project.similar}#brief`} variant="secondary">
              Start a similar project
            </ButtonLink>
          </div>

          <dl
            className="rise mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t rule pt-8 sm:grid-cols-3 lg:grid-cols-5"
            style={delay(280)}
          >
            {meta.map((item) => (
              <div key={item.label}>
                <dt className="eyebrow">{item.label}</dt>
                <dd className="mt-2 text-[0.95rem] font-bold leading-snug">{item.value}</dd>
              </div>
            ))}
          </dl>
        </header>
      </Section>

      <Section tone="base" className="pt-14 sm:pt-20">
        <div className="wrap">
          <Reveal>
            <Depth side="centre">
            <div className="relative [transform-style:preserve-3d] sm:pb-16 sm:pr-16">
              <BrowserFrame label={project.domain}>
                <ShotImage shot={project.cover} sizes="(min-width: 1280px) 1100px, 92vw" preload />
              </BrowserFrame>
              <div className="absolute bottom-0 right-0 hidden w-[20%] sm:block [transform:translateZ(70px)]">
                <PhoneFrame>
                  <ShotImage shot={project.phone} sizes="230px" />
                </PhoneFrame>
              </div>
            </div>
            </Depth>
          </Reveal>
        </div>

        <div className="wrap grid gap-8 section-y lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="eyebrow">Overview</p>
          </div>
          <div className="flex flex-col gap-6 lg:col-span-8">
            {project.overview.map((paragraph, i) => (
              <Reveal
                key={i}
                as="p"
                delay={i * 0.08}
                className="text-[clamp(1.125rem,1rem+0.5vw,1.375rem)] leading-[1.55]"
              >
                {paragraph}
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="alt" aria-labelledby="screens-title" className="section-y">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Screens</p>
            <h2 id="screens-title" className="title-lg mt-4">
              From the live site
            </h2>
          </Reveal>

          <div className="mt-12 grid items-center gap-x-10 gap-y-14 lg:grid-cols-12">
            {desktops[0] ? (
              <Reveal className="lg:col-span-8">
                <Figure shot={desktops[0]} sizes="(min-width: 1024px) 760px, 92vw" />
              </Reveal>
            ) : null}
            {phones[0] ? (
              <Reveal delay={0.08} className="lg:col-span-4">
                <Figure shot={phones[0]} sizes="272px" />
              </Reveal>
            ) : null}
          </div>

          {desktops.length > 1 ? (
            <div className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2">
              {desktops.slice(1).map((shot, i) => (
                <Reveal key={shot.src} delay={i * 0.08}>
                  <Figure shot={shot} sizes="(min-width: 768px) 560px, 92vw" />
                </Reveal>
              ))}
            </div>
          ) : null}
        </div>
      </Section>

      <Section tone="base" aria-labelledby="built-title" className="section-y">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 id="built-title" className="eyebrow">
              What was built
            </h2>
            <CheckList
              items={project.features}
              className="mt-6 border-t rule [&>li]:border-b [&>li]:border-[var(--rule)] [&>li]:py-4"
              itemClassName="text-base font-medium"
            />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <h2 className="eyebrow">Built with</h2>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {project.stack.map((tech) => (
                <li key={tech} className="rounded-md border border-line px-3.5 py-2 text-sm font-semibold">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <ContactCta
        title="Want something similar?"
        text={`Tell me about your business and I’ll come back with a written quote for a site like ${project.name}.`}
        href={`/contact?package=${project.similar}#brief`}
      />

      <nav aria-label="Next project">
        <Section tone="alt">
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
