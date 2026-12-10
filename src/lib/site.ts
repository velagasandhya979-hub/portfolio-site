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
  /** The line from the logo artwork. */
  tagline: "Build · Automate · Grow",
  /** What the studio offers, in a few words: page title and share image. */
  offer: "Websites, Landing Pages & AI Chatbots",
  headline: "Turning ideas into digital reality.",
  /** For search results and link previews (about 150 characters). */
  description:
    "Websites, landing pages and AI chatbots for small businesses, designed and built by V. Abhiram. Clear prices and a fixed quote before any work starts.",
  /** The first paragraph of the home page. */
  intro:
    "I’m Abhiram, founder of Pixel Studios. I design and build websites, landing pages and AI chatbots for small businesses, from the first sketch to launch day.",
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
  email: "",
  whatsapp: "",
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
