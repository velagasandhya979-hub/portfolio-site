import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary";

// Colours come from the surrounding band (see globals.css), so the same
// button is blue on white, amber on navy and white on blue.
const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--btn-bg)] text-[var(--btn-fg)] hover:bg-[var(--btn-hover-bg)] hover:text-[var(--btn-hover-fg)]",
  secondary:
    "border-2 border-[var(--fg)] text-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)]",
};

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  /** Show the trailing arrow. */
  arrow?: boolean;
  className?: string;
  onClick?: () => void;
};

/** Rectangular button-link. Internal paths use next/link; https/mailto use <a>. */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  arrow = false,
  className = "",
  onClick,
}: ButtonLinkProps) {
  const classes = `group inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 text-[0.95rem] font-bold transition-colors duration-200 ${variants[variant]} ${className}`;

  const content = (
    <>
      {children}
      {arrow ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2.5 8h10.5M9 4l4 4-4 4" />
        </svg>
      ) : null}
    </>
  );

  if (/^(https?:|mailto:)/.test(href)) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        className={classes}
        onClick={onClick}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} onClick={onClick}>
      {content}
    </Link>
  );
}
