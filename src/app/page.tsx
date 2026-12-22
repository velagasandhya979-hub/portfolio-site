import type { Metadata } from "next";
import { ChatbotSpotlight } from "@/components/home/chatbot-spotlight";
import { ContactCta } from "@/components/home/contact-cta";
import { Chapters } from "@/components/film/chapters";
import { Film } from "@/components/film/film";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { Offerings } from "@/components/home/offerings";
import { Process } from "@/components/home/process";
import { SelectedWork } from "@/components/home/selected-work";
import { baseOpenGraph } from "@/lib/metadata";
import { faqItems } from "@/lib/services";
import { site } from "@/lib/site";

// The title and description come from the layout; this adds the canonical URL
// and the link preview for the home page itself.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    ...baseOpenGraph,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    url: "/",
  },
};

// Prices live on /pricing. On the home page the FAQ opens on timing and the
// cost question comes last, so nothing here leads with numbers.
const homeFaq = faqItems(["time", "provide", "chatbot", "revisions", "international", "ownership", "promises", "cost"]);

export default function HomePage() {
  return (
    <main id="main" className="flex-1">
      <Film>
        <Hero />
        <Chapters />
      </Film>
      <Process />
      <SelectedWork />
      <Offerings />
      <ChatbotSpotlight />
      <Faq items={homeFaq} />
      <ContactCta />
    </main>
  );
}
