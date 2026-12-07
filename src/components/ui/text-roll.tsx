/**
 * Label whose text rolls up and is replaced by a copy sliding in from below
 * on hover/focus. The host element (link or button) needs the `roll-host`
 * class; the animation itself is CSS (see globals.css). The duplicate is
 * hidden from assistive tech so the label is only read once.
 */
export function TextRoll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}
