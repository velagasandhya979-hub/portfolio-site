import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/page-placeholder";

export const metadata: Metadata = { title: "Experiments" };

export default function ExperimentsPage() {
  return (
    <PagePlaceholder
      index="05"
      title="Experiments"
      description="Small studies in motion, interface detail and interaction — the place where ideas get tested before they reach a real product."
    />
  );
}
