/**
 * The Pixel Studios mark: three square "pixels" breaking away from a slanted
 * "P". Redrawn as flat vector shapes from the original artwork, so it stays
 * sharp at any size and takes its colour from `currentColor`.
 *
 * The same path is in src/app/icon.svg (favicon and app icons, see
 * scripts/make-icons.mjs); the social-share image imports it from here.
 * Change both files together.
 */
export const MARK_PATH =
  "M54.19 0H127.95A40.03 40.03 0 0 1 127.95 80.05H90.71L110.46 56.04H127.95A16.01 16.01 0 0 0 127.95 24.02H72.45ZM72.45 43.55H107.9L61.48 100H26.03ZM15.78 0h19.35v19.35h-19.35ZM0 19.35h15.78v15.78h-15.78ZM36.41 30.56h14.18v14.18h-14.18Z";

/** The mark is 1.68 times wider than it is tall. */
export const MARK_WIDTH = 167.98;
export const MARK_HEIGHT = 100;

type LogoMarkProps = {
  className?: string;
  /** Give a title only when the mark stands alone; next to the name it is decorative. */
  title?: string;
};

export function LogoMark({ className, title }: LogoMarkProps) {
  return (
    <svg
      viewBox={`0 0 ${MARK_WIDTH} ${MARK_HEIGHT}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      className={className}
      fill="currentColor"
    >
      <path d={MARK_PATH} />
    </svg>
  );
}

type LogoProps = {
  /** "dark" for light backgrounds (violet mark, navy name), "light" for the navy footer. */
  tone?: "dark" | "light";
  className?: string;
};

/**
 * Horizontal lockup: the mark beside "PIXEL" over "STUDIOS". The two lines
 * are tracked to the same width (measured in Manrope), echoing the stacked
 * wordmark of the original logo. It is decorative: the link around it
 * carries the accessible name.
 */
export function Logo({ tone = "dark", className = "" }: LogoProps) {
  const dark = tone === "dark";

  return (
    <span aria-hidden="true" className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark className={`h-8 w-auto shrink-0 ${dark ? "text-violet" : "text-white"}`} />
      <span className="flex flex-col gap-[0.35rem] leading-none">
        <span
          className={`mr-[-0.18em] text-[1.375rem] font-extrabold tracking-[0.18em] ${dark ? "text-navy" : "text-white"}`}
        >
          PIXEL
        </span>{" "}
        {/* The space keeps the text "PIXEL STUDIOS", matching the link's name. */}
        <span
          className={`mr-[-0.425em] pl-px text-[0.6875rem] font-semibold tracking-[0.425em] ${dark ? "text-slate" : "text-mist"}`}
        >
          STUDIOS
        </span>
      </span>
    </span>
  );
}
