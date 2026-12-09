import { ChatbotSpotlight } from "@/components/home/chatbot-spotlight";
import { ContactCta } from "@/components/home/contact-cta";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { PricingSection } from "@/components/home/pricing-section";
import { Process } from "@/components/home/process";
import { SelectedWork } from "@/components/home/selected-work";
import { ServicesPreview } from "@/components/home/services-preview";
import { Why } from "@/components/home/why";

export default function HomePage() {
  return (
    <main id="main" className="flex-1">
      <Hero />
      <SelectedWork />
      <ServicesPreview />
      <ChatbotSpotlight />
      <Process />
      <PricingSection />
      <Why />
      <Faq />
      <ContactCta />
    </main>
  );
}
