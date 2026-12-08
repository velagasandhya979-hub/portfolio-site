type LogoProps = {
  className?: string;
  title?: string;
  /** "navy" tile for light backgrounds, "white" tile for the navy footer. */
  variant?: "navy" | "white";
};

/**
 * Provisional identity mark: a rounded tile with a bold "V" and an amber dot.
 * Palette colours only. Replace the artwork here when the final logo lands.
 */
export function Logo({ className, title, variant = "navy" }: LogoProps) {
  const tile = variant === "navy" ? "#0B1B34" : "#FFFFFF";
  const mark = variant === "navy" ? "#FFFFFF" : "#0B1B34";

  return (
    <svg
      viewBox="0 0 48 48"
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={className}
      fill="none"
    >
      <rect width="48" height="48" rx="11" fill={tile} />
      <path
        d="M12 16 22.5 33 33 16"
        stroke={mark}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="38.5" cy="9.5" r="3.8" fill="#FFB020" />
    </svg>
  );
}
