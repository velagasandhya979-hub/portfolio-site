import Link from "next/link";
import { Depth } from "@/components/motion/depth";
import { Reveal } from "@/components/motion/reveal";
import { BrowserFrame } from "@/components/ui/browser-frame";
import { Arrow, ButtonLink } from "@/components/ui/button-link";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { ShotImage } from "@/components/work/shot-image";
import type { Project } from "@/lib/projects";

/**
 * One project: the real desktop screenshot in a browser window with the phone
 * version overlapping its corner, beside the facts and two links. `flip`
 * swaps the sides on wide screens so a list of rows alternates.
 */
export function ProjectRow({
  project,
  flip = false,
  headingLevel = 3,
}: {
  project: Project;
  flip?: boolean;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const caseStudy = `/work/${project.slug}`;

  return (
    <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
      <Reveal className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
        <Link href={caseStudy} tabIndex={-1} aria-hidden="true" className="group block">
          <Depth side={flip ? "right" : "left"}>
          <div className="relative [transform-style:preserve-3d] sm:pb-12 sm:pr-12">
            <div className="transition-transform duration-300 ease-out-soft group-hover:-translate-y-1">
              <BrowserFrame label={project.domain}>
                <ShotImage shot={project.cover} sizes="(min-width: 1024px) 55vw, 100vw" />
              </BrowserFrame>
            </div>
            <div
              className="absolute bottom-0 right-0 hidden w-[23%] sm:block [transform:translateZ(70px)]"
            >
              <PhoneFrame>
                <ShotImage shot={project.phone} sizes="180px" />
              </PhoneFrame>
            </div>
          </div>
          </Depth>
        </Link>
      </Reveal>

      <Reveal delay={0.08} className={`lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
        <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] accent">
          {project.index} &middot; {project.kind}
        </p>
        <Heading className="title-lg mt-4">
          <Link href={caseStudy} className="underline-offset-[6px] hover:underline">
            {project.name}
          </Link>
        </Heading>
        <p className="prose-copy mt-4">{project.summary}</p>

        <ul className="mt-7 border-t rule">
          {project.highlights.map((item) => (
            <li key={item} className="flex gap-3 border-b py-3 text-[0.95rem] font-semibold rule">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="mt-[0.2rem] size-4 shrink-0 accent"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 8.5l3.2 3.2L13 4.8" />
              </svg>
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <ButtonLink href={caseStudy} variant="secondary" arrow>
            Read the case study<span className="sr-only">: {project.name}</span>
          </ButtonLink>
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 text-[0.95rem] font-bold accent underline-offset-4 hover:underline"
          >
            Visit the live site<span className="sr-only"> of {project.name} (opens in a new tab)</span>
            <Arrow external />
          </a>
        </div>
      </Reveal>
    </article>
  );
}
