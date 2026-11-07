import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/page-placeholder";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <PagePlaceholder
      index="02"
      title="About"
      description="The story behind V.ABHIRAM — background, approach to design and engineering, and the way ideas become working products."
    />
  );
}
