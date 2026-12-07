type LogoProps = {
  className?: string;
  title?: string;
};

/**
 * Provisional identity mark: a sun-yellow disc with a bold "V" and a coral dot.
 * Replace the artwork here when the final logo vector lands.
 */
export function Logo({ className, title }: LogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={className}
      fill="none"
    >
      <circle cx="24" cy="24" r="24" fill="#FFC83D" />
      <path
        d="M12.5 15.5 24 34l11.5-18.5"
        stroke="#0E1230"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="37" cy="11.5" r="4.6" fill="#FF5B3F" />
    </svg>
  );
}
