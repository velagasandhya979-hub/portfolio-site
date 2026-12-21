import type { ReactNode } from "react";
import { PixelJourney } from "@/components/pixel-journey";

/**
 * A template re-mounts on every navigation (a layout does not), so this gives
 * each page a short fade-and-rise entrance: the Framer "page transition"
 * idea, done in CSS so it needs no JavaScript and respects reduced motion.
 * It also holds the background pixel journey, which re-reads each page's
 * sections when it mounts.
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <div className="page-enter flex flex-1 flex-col">
      <PixelJourney />
      {children}
    </div>
  );
}
