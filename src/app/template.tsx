import type { ReactNode } from "react";
import { PixelScene } from "@/components/scene/pixel-scene";

/**
 * A template re-mounts on every navigation (a layout does not), so this gives
 * each page a short fade-and-rise entrance: the Framer "page transition"
 * idea, done in CSS so it needs no JavaScript and respects reduced motion.
 * It also holds the 3D pixel scene, which re-reads each page's
 * sections when it mounts.
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <div className="page-enter flex flex-1 flex-col">
      <PixelScene />
      {children}
    </div>
  );
}
