import Link from "next/link";
import type { ReactNode } from "react";
import { TextRoll } from "@/components/ui/text-roll";

type Variant = "solid" | "paper" | "accent" | "ghost";

const variants: Record<Variant, string> = {
  solid: "bg-ink text-paper hover:bg-blue",
  paper: "bg-paper text-ink hover:bg-yellow",
  accent: "bg-orange text-ink hover:bg-yellow",
  ghost:
    "border-2 border-current hover:bg-[var(--fg)] hover:text-[var(--bg)] hover:border-[var(--fg)]",
};

type ActionLinkProps = {
  href: string;
  children: string;
  variant?: Variant;
  className?: string;
};

/** Pill button-link with a rolling label and an arrow that turns on hover. */
export function ActionLink({ href, children, variant = "solid", className = "" }: ActionLinkProps) {
  const classes = `roll-host group inline-flex items-center gap-3 rounded-full py-3 pl-6 pr-3 text-[0.95rem] font-semibold tracking-tight transition-colors duration-300 ${variants[variant]} ${className}`;

  const content: ReactNode = (
    <>
      <TextRoll>{children}</TextRoll>
      <span
        aria-hidden="true"
        className="grid size-8 place-items-center rounded-full bg-current/15 transition-transform duration-500 group-hover:-rotate-45"
      >
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 8h10.5M9 4l4 4-4 4" />
        </svg>
      </span>
    </>
  );

  if (/^(https?:|mailto:)/.test(href)) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
