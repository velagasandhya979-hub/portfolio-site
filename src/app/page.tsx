import { Capabilities } from "@/components/home/capabilities";
import { ContactCta } from "@/components/home/contact-cta";
import { Hero } from "@/components/home/hero";
import { Intro } from "@/components/home/intro";
import { SelectedWork } from "@/components/home/selected-work";
import { ServicesPreview } from "@/components/home/services-preview";
import { Ticker } from "@/components/ui/ticker";

const tickerItems = ["Websites", "Landing pages", "AI chatbots", "Motion", "Design"];

export default function HomePage() {
  return (
    <main id="main" className="flex-1">
      <Hero />
      <Ticker items={tickerItems} band="violet" />
      <Intro />
      <SelectedWork />
      <ServicesPreview />
      <Capabilities />
      <ContactCta />
    </main>
  );
}
