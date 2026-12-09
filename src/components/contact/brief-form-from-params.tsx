"use client";

import { useSearchParams } from "next/navigation";
import { BriefForm } from "@/components/contact/brief-form";
import { getPackage } from "@/lib/pricing";

/**
 * Reads ?package=<slug> (set by the "Get started" buttons on the pricing
 * cards) and pre-selects that package. Unknown values are ignored.
 *
 * useSearchParams needs a <Suspense> boundary above it (see contact/page.tsx):
 * the page itself stays static, and this part is filled in in the browser.
 */
export function BriefFormFromParams() {
  const slug = getPackage(useSearchParams().get("package"))?.slug ?? null;
  return <BriefForm key={slug ?? "none"} initialPackage={slug} />;
}
