import type { PackageSlug } from "@/lib/pricing";

/** A real screenshot of the project, stored in /public/work/<slug>/. */
export type Shot = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

const desktop = (src: string, alt: string, caption: string): Shot => ({
  src,
  alt,
  caption,
  width: 2000,
  height: 1250,
});

const mobile = (src: string, alt: string, caption: string): Shot => ({
  src,
  alt,
  caption,
  width: 780,
  height: 1460,
});

export type Project = {
  slug: string;
  index: string;
  name: string;
  /** "Client project" or "Demo project": never blur the two. */
  kind: "Client project" | "Demo project";
  category: string;
  /** One-line positioning statement. */
  line: string;
  /** Short, accurate description for cards, metadata and search results. */
  summary: string;
  /** Three short, verified highlights for the project rows. */
  highlights: string[];
  overview: string[];
  status: string;
  role: string;
  year: string;
  /** Must be https. Shown as "Visit the live site". */
  liveUrl: string;
  /** Shown in the browser frame's address bar. Leave out and the frame has no address bar. */
  domain?: string;
  /** Only features that exist on the live site, checked by hand. */
  features: string[];
  /** Only technologies the project actually uses. */
  stack: string[];
  cover: Shot;
  phone: Shot;
  gallery: Shot[];
  /** Which package the "Want something similar?" button pre-selects. */
  similar: PackageSlug;
};

/**
 * Everything below was checked against the live sites and their source code
 * (December 2026). Screenshots were taken from the live sites and leave out
 * personal contact details and the shop's sample ratings and testimonials.
 */
export const projects: Project[] = [
  {
    slug: "sandya-silks",
    index: "01",
    name: "Sandya Silks",
    kind: "Client project",
    category: "Online saree boutique",
    line: "A silk and handloom saree boutique, with live video shopping.",
    summary:
      "An online boutique for pure silk and handloom sarees: browse the collection, save favourites, build an estimate and order over WhatsApp, or book a video call to see each saree live.",
    highlights: [
      "Catalogue with collections, filters and search",
      "Video-call booking and WhatsApp ordering",
      "Wishlist and estimate cart, no sign-up needed",
    ],
    overview: [
      "Sandya Silks sells pure silk and handloom sarees from a physical store where stock changes often. Customers want to see the drape and colour before they buy, so the site is built around video shopping: pick a time, see each saree live on a call, and pay only when sure.",
      "There is no online checkout. Visitors browse by collection or occasion, filter and search, save a wishlist and build an estimate, and the order or booking goes out as a ready-written WhatsApp message. A FastAPI and PostgreSQL catalogue API is in development, so products can be updated without redeploying the site.",
    ],
    status: "Live · API in development",
    role: "Design and development",
    year: "2026",
    liveUrl: "https://sandya-silks.vercel.app",
    domain: "sandya-silks.vercel.app",
    features: [
      "Collections, occasions and a full catalogue with filters, sorting and search",
      "Product pages with a photo gallery and zoom",
      "Wishlist, recently viewed and an estimate cart, saved in the browser",
      "Orders and enquiries sent as ready-written WhatsApp messages",
      "Video-call booking with a preferred date and time",
      "Clean page addresses, per-page search titles and a generated sitemap",
      "Security headers, privacy and terms pages, and a custom 404 page",
    ],
    stack: ["HTML", "CSS", "JavaScript", "FastAPI", "Python", "PostgreSQL", "Supabase", "Vercel", "Render"],
    cover: desktop(
      "/work/sandya-silks/home.webp",
      "Sandya Silks home page: a woven silk banner with the shop name, and buttons to book a video call or view all sarees.",
      "Home page",
    ),
    phone: mobile(
      "/work/sandya-silks/mobile-home.webp",
      "Sandya Silks home page on a phone.",
      "Home page on a phone",
    ),
    gallery: [
      desktop(
        "/work/sandya-silks/collections.webp",
        "Three collection cards: Pure Pattu, Handloom Cottons, and Special Drapes and Weaves.",
        "Collections",
      ),
      desktop(
        "/work/sandya-silks/catalogue.webp",
        "The All sarees page with category filters, a sort menu and product cards.",
        "Catalogue with filters",
      ),
      desktop(
        "/work/sandya-silks/booking.webp",
        "A Book a video call form with mobile number, preferred date and preferred time.",
        "Video-call booking",
      ),
      mobile(
        "/work/sandya-silks/mobile-product.webp",
        "A saree product page on a phone, with a large photo and thumbnails.",
        "Product page on a phone",
      ),
    ],
    similar: "website",
  },
  {
    slug: "chandra-estates",
    index: "02",
    name: "Chandra Estates",
    kind: "Demo project",
    category: "Real estate demo",
    line: "A real estate site with listings, filters and an AI assistant.",
    summary:
      "A demonstration real estate site: twelve sample properties in four categories, with filters, search, a page for every property and an AI assistant that answers visitor questions.",
    highlights: [
      "Listings with category, price and text search",
      "A page for every property, with a gallery",
      "AI assistant (Botpress) built into the site",
    ],
    overview: [
      "Chandra Estates is a demonstration site, built to show how a property business could present its listings online. Every property is fictional and clearly labelled as a sample, with illustrative prices and stock photography.",
      "Visitors can browse houses, apartments, land and farm houses, filter by type and price, search by name or location, and open a page for each property. A Botpress AI assistant, styled for the brand, answers visitor questions right on the page.",
    ],
    status: "Live demo",
    role: "Design, development and chatbot setup",
    year: "2026",
    liveUrl: "https://velagasandhya979-hub.github.io/chandras-real-estate-site/",
    features: [
      "Twelve sample properties in four categories, loaded from a data file",
      "Category filters, a price filter, sorting and search by name or location",
      "A page for each property with a photo gallery and key details",
      "AI assistant (Botpress) embedded and branded for the site",
      "A demo enquiry form, clearly marked as not sending anything",
      "Respects the visitor’s reduced-motion setting",
    ],
    stack: ["HTML", "CSS", "JavaScript", "JSON", "Botpress", "GitHub Pages"],
    cover: desktop(
      "/work/chandra-estates/home.webp",
      "Chandra Estates home page: the name in large serif type beside a photo of a house at dusk.",
      "Home page",
    ),
    phone: mobile(
      "/work/chandra-estates/mobile-home.webp",
      "Chandra Estates home page on a phone.",
      "Home page on a phone",
    ),
    gallery: [
      desktop(
        "/work/chandra-estates/assistant.webp",
        "The Chandra Estates AI assistant open on the home page, answering a question about which properties are available.",
        "AI assistant answering a visitor",
      ),
      desktop(
        "/work/chandra-estates/listings.webp",
        "The listings page with category chips, search, price and sort controls, and property cards marked Demo listing.",
        "Listings with filters and search",
      ),
      desktop(
        "/work/chandra-estates/property.webp",
        "A property page with a large photo, thumbnails, price and key details.",
        "Property page",
      ),
      mobile(
        "/work/chandra-estates/mobile-listings.webp",
        "The listings page on a phone, with filters and search.",
        "Listings on a phone",
      ),
    ],
    similar: "landing-chatbot",
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug: string): Project {
  const i = projects.findIndex((project) => project.slug === slug);
  return projects[(i + 1) % projects.length];
}
