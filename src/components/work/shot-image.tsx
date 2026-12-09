import Image from "next/image";
import { withBasePath } from "@/lib/base-path";
import type { Shot } from "@/lib/projects";

/**
 * A project screenshot that fills its frame (BrowserFrame or PhoneFrame).
 * `sizes` tells the browser how wide it will be drawn, so it downloads the
 * smallest file that still looks sharp.
 */
export function ShotImage({
  shot,
  sizes,
  preload = false,
}: {
  shot: Shot;
  sizes: string;
  /** Only for the largest image above the fold. */
  preload?: boolean;
}) {
  return (
    <Image
      src={withBasePath(shot.src)}
      alt={shot.alt}
      fill
      sizes={sizes}
      preload={preload}
      className="object-cover object-top"
    />
  );
}
