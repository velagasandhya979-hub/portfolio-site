import { ContactCta } from "@/components/home/contact-cta";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { Process } from "@/components/home/process";
import { SelectedWork } from "@/components/home/selected-work";
import { ServicesPreview } from "@/components/home/services-preview";

export default function HomePage() {
  return (
    <main id="main" className="flex-1">
      <Hero />
      <ServicesPreview />
      <SelectedWork />
      <Process />
      <Faq />
      <ContactCta />
    </main>
  );
}
