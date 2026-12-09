import Link from "next/link";
import type { ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary";

// Colours come from the surrounding band (see globals.css), so the same
// button is violet on white, amber on navy and white on violet.
const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--btn-bg)] text-[var(--btn-fg)] hover:bg-[var(--btn-hover-bg)] hover:text-[var(--btn-hover-fg)]",
  secondary:
    "border-2 border-[var(--fg)] text-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)]",
};

/** Shared by ButtonLink and the few real <button>s that must look the same. */
export function buttonClasses(variant: ButtonVariant = "primary", className = "") {
  return `group inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 text-[0.95rem] font-bold transition-colors duration-200 ${variants[variant]} ${className}`;
}

export function Arrow({ external = false }: { external?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={`size-4 shrink-0 transition-transform duration-200 ${
        external
          ? "group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          : "group-hover:translate-x-0.5"
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={external ? "M4.5 11.5l7-7M6 4.5h5.5V10" : "M2.5 8h10.5M9 4l4 4-4 4"} />
    </svg>
  );
}

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  /** Show the trailing arrow (a diagonal one for external links). */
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
  const classes = buttonClasses(variant, className);
  const external = /^https?:/.test(href);

  const content = (
    <>
      {children}
      {arrow ? <Arrow external={external} /> : null}
      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </>
  );

  if (external || href.startsWith("mailto:")) {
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
