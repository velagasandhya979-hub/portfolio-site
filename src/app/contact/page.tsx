import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/page-placeholder";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <PagePlaceholder
      index="06"
      title="Contact"
      description="A direct route to discuss a website, landing page or chatbot project. Contact details are added once confirmed — nothing is published here until it is accurate."
    />
  );
}
