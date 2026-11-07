import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/page-placeholder";

export const metadata: Metadata = { title: "Services" };

export default function ServicesPage() {
  return (
    <PagePlaceholder
      index="04"
      title="Services"
      description="Premium website design and development, focused business landing pages, and AI chatbots — described plainly, with no promises beyond what can be delivered."
    />
  );
}
