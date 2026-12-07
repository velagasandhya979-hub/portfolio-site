import { Capabilities } from "@/components/home/capabilities";
import { ContactCta } from "@/components/home/contact-cta";
import { Hero } from "@/components/home/hero";
import { Intro } from "@/components/home/intro";
import { Marquee } from "@/components/home/marquee";
import { SelectedWork } from "@/components/home/selected-work";
import { ServicesPreview } from "@/components/home/services-preview";

export default function HomePage() {
  return (
    <main id="main" className="flex-1">
      <Hero />
      <Marquee />
      <Intro />
      <SelectedWork />
      <ServicesPreview />
      <Capabilities />
      <ContactCta />
    </main>
  );
}
