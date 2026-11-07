import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "ghost" | "quiet";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-all duration-300 ease-out-soft";

const variants: Record<Variant, string> = {
  primary:
    "bg-pearl px-6 py-3 text-void hover:bg-white hover:shadow-[0_0_40px_-12px_rgba(243,243,240,0.55)]",
  ghost:
    "border border-silver/20 px-6 py-3 text-pearl/85 hover:border-ice/50 hover:text-pearl",
  quiet: "text-sm text-smoke underline-offset-4 hover:text-pearl hover:underline",
};

type ActionLinkProps = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  external?: boolean;
  onClick?: () => void;
};

/** Reusable link-shaped action used across the site. */
export function ActionLink({
  href,
  children,
  variant = "primary",
  className = "",
  external = false,
  onClick,
}: ActionLinkProps) {
  const classes = `${base} ${variants[variant]} ${className}`;

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes} onClick={onClick}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} onClick={onClick}>
      {children}
    </Link>
  );
}
