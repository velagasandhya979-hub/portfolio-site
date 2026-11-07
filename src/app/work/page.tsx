import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/page-placeholder";

export const metadata: Metadata = { title: "Work" };

export default function WorkPage() {
  return (
    <PagePlaceholder
      index="03"
      title="Work"
      description="Selected projects, presented as full case studies — Sandya Silks and Chandras Estates, with the design direction, implementation and current status of each."
    />
  );
}
