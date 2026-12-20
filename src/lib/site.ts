/**
 * Single source of truth for identity, navigation and contact details.
 * Everything public-facing that might change lives here, not in components.
 */

export const site = {
  name: "Pixel Studios",
  /** The person behind the studio: footer, About page and structured data. */
  founder: "V. Abhiram",
  /** Used in conversational copy ("message Abhiram"). */
  firstName: "Abhiram",
  /** The brand line: page titles, footer, share image and client documents. */
  tagline: "Build. Automate. Grow.",
  /** The four services in a few words: share image and its alt text. */
  offer: "AI Websites, Chatbots & Automation",
  headline: "Turning ideas into digital reality.",
  /** For search results and link previews (about 150 characters). */
  description:
    "AI website development, AI chatbots and automation for small businesses, by V. Abhiram. Clear starting prices and a written quote before any work starts.",
  /** The first paragraph of the home page. */
  intro:
    "I’m Abhiram, founder of Pixel Studios. I design and build websites, AI chatbots and automations for small businesses, from the first conversation to launch day and the support after it.",
  /** Shows "Taking new projects" in the hero. Set to false when you're fully booked. */
  available: true,
  nav: [
    { label: "Home", href: "/", index: "01" },
    { label: "Work", href: "/work", index: "02" },
    { label: "Services", href: "/services", index: "03" },
    { label: "Pricing", href: "/pricing", index: "04" },
    { label: "About", href: "/about", index: "05" },
    { label: "Contact", href: "/contact", index: "06" },
  ],
  legal: [
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Refund & Cancellation", href: "/refund-policy" },
  ],
} as const;

/**
 * ---------------------------------------------------------------------
 * LEGAL DETAILS — used by the Terms, Privacy and Refund pages.
 * ---------------------------------------------------------------------
 * Have the legal pages reviewed before relying on them. Until a value is
 * filled in, the pages fall back to neutral wording, never a raw placeholder.
 *
 *   jurisdiction  e.g. "Telangana, India": the law that governs the terms.
 *                 Empty → "the governing law named in your project agreement".
 *   updated       the date shown on all three pages.
 */
export const legal = {
  jurisdiction: "",
  updated: "20 December 2026",
} as const;

/**
 * Splits the headline before its last two words, which are set in the accent
 * colour: "Turning ideas into" + "digital reality.".
 */
export function headlineParts(headline: string): [string, string] {
  const words = headline.trim().split(/\s+/);
  if (words.length < 3) return [headline, ""];
  return [words.slice(0, -2).join(" "), words.slice(-2).join(" ")];
}

/**
 * ---------------------------------------------------------------------
 * CONTACT DETAILS — fill these in, nothing else needs to change.
 * ---------------------------------------------------------------------
 * Leave a field empty ("") and that channel simply isn't shown.
 * Only real, public, professional details belong here: this file ships
 * to every visitor's browser.
 *
 *   email      "name@yourdomain.com"
 *   whatsapp   digits only, with country code, e.g. "919876543210"
 *   linkedin   full https URL of your profile
 *   github     full https URL of your profile
 *   instagram  full https URL of your profile
 */
export const contact = {
  email: "pixelstudios.service@gmail.com",
  whatsapp: "916303325044",
  linkedin: "",
  github: "",
  instagram: "",
} as const;

export type ContactChannel = {
  id: string;
  label: string;
  /** What is shown to the visitor. */
  display: string;
  href: string;
  external: boolean;
};

// Deliberately strict: no "?", "&", "#", "%" or "," so a mistyped value can
// never add mailto: parameters such as extra recipients.
const EMAIL_PATTERN =
  /^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

/** Accepts only https URLs: guards against javascript: / data: values. */
function safeHttpsUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Returns only the channels that are configured and valid. */
export function contactChannels(): ContactChannel[] {
  const channels: ContactChannel[] = [];

  if (EMAIL_PATTERN.test(contact.email)) {
    channels.push({
      id: "email",
      label: "Email",
      display: contact.email,
      href: `mailto:${contact.email}?subject=${encodeURIComponent("Project enquiry")}`,
      external: true,
    });
  }

  if (/^\d{8,15}$/.test(contact.whatsapp)) {
    channels.push({
      id: "whatsapp",
      label: "WhatsApp",
      display: `+${contact.whatsapp}`,
      href: `https://wa.me/${contact.whatsapp}`,
      external: true,
    });
  }

  const social: Array<[string, string, string]> = [
    ["linkedin", "LinkedIn", contact.linkedin],
    ["github", "GitHub", contact.github],
    ["instagram", "Instagram", contact.instagram],
  ];

  for (const [id, label, raw] of social) {
    const href = raw ? safeHttpsUrl(raw) : null;
    if (href) {
      channels.push({
        id,
        label,
        display: new URL(href).pathname.replace(/\/+$/, "") || label,
        href,
        external: true,
      });
    }
  }

  return channels;
}

/**
 * The validated email address and WhatsApp number the contact form sends
 * briefs to. null when the field is empty or invalid.
 */
export function briefTargets(): { email: string | null; whatsapp: string | null } {
  return {
    email: EMAIL_PATTERN.test(contact.email) ? contact.email : null,
    whatsapp: /^\d{8,15}$/.test(contact.whatsapp) ? contact.whatsapp : null,
  };
}
