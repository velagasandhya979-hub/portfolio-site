import type { ReactNode } from "react";

type Tone = "indigo" | "coral" | "sun" | "lilac" | "peach" | "ink";

/** A word with a colour block behind it, for headlines. */
export function Hl({
  c,
  children,
  tilt = 0,
}: {
  c: Tone;
  children: ReactNode;
  /** Degrees of rotation, for a hand-placed look. */
  tilt?: number;
}) {
  return (
    <span
      className="hl"
      data-c={c}
      style={tilt ? { transform: `rotate(${tilt}deg)` } : undefined}
    >
      {children}
    </span>
  );
}
