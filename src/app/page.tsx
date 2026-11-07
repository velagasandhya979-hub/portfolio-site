import { ContactCta } from "@/components/home/contact-cta";
import { Intro } from "@/components/home/intro";
import { SelectedWork } from "@/components/home/selected-work";
import { ServicesPreview } from "@/components/home/services-preview";
import { Hero } from "@/components/hero";

export default function HomePage() {
  return (
    <main id="main" className="flex-1">
      <Hero />
      <Intro />
      <SelectedWork />
      <ServicesPreview />
      <ContactCta />
    </main>
  );
}
