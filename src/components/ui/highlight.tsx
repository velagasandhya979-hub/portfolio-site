import type { ReactNode } from "react";

type Tone = "red" | "orange" | "yellow" | "green" | "cyan" | "blue" | "violet" | "pink" | "ink";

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
