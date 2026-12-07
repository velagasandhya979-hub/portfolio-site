import Link from "next/link";
import type { ReactNode } from "react";

type ActionLinkProps = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "ghost" | "line";
  className?: string;
};

const base =
  "group inline-flex items-center gap-3 text-sm font-medium transition-colors duration-300";

const variants = {
  solid:
    "h-12 rounded-full bg-pearl px-7 text-void hover:bg-ice-bright",
  ghost:
    "h-12 rounded-full border border-silver/25 px-7 text-pearl hover:border-ice hover:text-ice-bright",
  line: "border-b border-silver/30 pb-1.5 text-pearl hover:border-ice hover:text-ice-bright",
} as const;

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}

/**
 * Link-as-button. Internal paths use next/link; anything else (mailto:, https:)
 * renders a plain anchor, and https links open in a new tab safely.
 */
export function ActionLink({
  href,
  children,
  variant = "solid",
  className = "",
}: ActionLinkProps) {
  const classes = `${base} ${variants[variant]} ${className}`;

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes}>
        {children}
        <Arrow />
      </Link>
    );
  }

  const opensNewTab = href.startsWith("https://");
  return (
    <a
      href={href}
      className={classes}
      {...(opensNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      <Arrow />
    </a>
  );
}
