import type { CSSProperties } from "react";
import Link from "next/link";
import { projects, type Project } from "@/lib/projects";

const rowColour: Record<Project["tone"], string> = {
  coral: "var(--color-coral)",
  indigo: "var(--color-lilac)",
};

/** Project index (the Framer "Project Index" pattern): each row floods with colour on hover. */
export function ProjectIndex() {
  return (
    <ul className="border-t rule">
      {projects.map((project) => (
        <li key={project.slug} className="border-b rule">
          <Link
            href={`/work/${project.slug}`}
            data-cursor="Open"
            style={{ "--row": rowColour[project.tone] } as CSSProperties}
            className="group -mx-4 grid items-center gap-x-6 gap-y-2 px-4 py-7 transition-colors duration-300 hover:bg-[var(--row)] focus-visible:bg-[var(--row)] sm:grid-cols-12 sm:py-9"
          >
            <span className="font-mono text-sm sm:col-span-1">{project.index}</span>
            <span className="display-lg sm:col-span-6">{project.name}</span>
            <span className="muted text-base sm:col-span-4">{project.category}</span>
            <span
              aria-hidden="true"
              className="hidden justify-self-end sm:col-span-1 sm:block"
            >
              <svg viewBox="0 0 16 16" className="size-9 transition-transform duration-500 group-hover:-rotate-45" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2.5 8h10.5M9 4l4 4-4 4" />
              </svg>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
