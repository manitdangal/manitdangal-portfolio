/**
 * Site-wide facts. Everything the pages, metadata and JSON-LD say about you
 * comes from this file, so edit it here and the whole site follows.
 */

export const site = {
  name: "Manit Dangal",
  url: "https://www.manitdangal.com.np",
  locale: "en",
  tagline: "Builder by logic. Artist by instinct.",
  homeTitle: "Manit Dangal — Tech Enthusiast & Builder from Nepal",
  description:
    "Manit Dangal is a tech enthusiast, backend developer, AI tools builder and embedded/IoT hardware maker from Panchkhal, Nepal. Builder of an SMS-controlled water pump, a bus accident alert system and an LED Dark Side of the Moon prism.",
  roles: [
    "Backend developer",
    "AI tools builder",
    "Embedded / IoT hardware",
    "Video clipper & editor",
  ],
  jobTitle: "Backend, AI & Embedded Developer",
  birthDate: "2006-09-21",
  location: {
    locality: "Panchkhal",
    region: "Bagmati Province",
    country: "Nepal",
    countryCode: "NP",
  },
  /**
   * Email is stored in two halves and only joined in the browser after a
   * click, so it never appears in the HTML that scrapers read.
   * TODO: fill both halves in, e.g. user "hello", domain "manitdangal.com.np".
   */
  email: { user: "", domain: "" },
  /** Optional portrait for the About page and Person schema, e.g. "/images/manit-dangal.jpg". */
  portrait: "" as string,
  /** Date the content was last meaningfully edited (drives sitemap lastmod). */
  updated: "2026-11-15",
  copyrightYear: 2026,
} as const;

export const socials = [
  { name: "GitHub", handle: "manitdangal", href: "https://github.com/manitdangal" },
  { name: "YouTube", handle: "@manitexplains", href: "https://www.youtube.com/@manitexplains" },
  { name: "TikTok", handle: "@manit.exe", href: "https://www.tiktok.com/@manit.exe" },
  { name: "Instagram", handle: "@manit.exe", href: "https://www.instagram.com/manit.exe" },
  {
    name: "LinkedIn",
    handle: "manit-dangal",
    href: "https://www.linkedin.com/in/manit-dangal-b86186324",
  },
] as const;

export const nav = [
  { label: "Work", href: "/#projects" },
  { label: "Clips", href: "/#clipping" },
  { label: "Skills", href: "/#skills" },
  { label: "Tools", href: "/tools" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
] as const;

export const skillGroups = [
  { title: "Languages", items: ["Python", "C / C++", "Java"] },
  { title: "Backend & web", items: ["Next.js", "WebSockets", "Nginx", "Linux VPS"] },
  {
    title: "Embedded & IoT",
    items: ["ESP32 / ESP32-C3", "ESP8266", "SIM800L GSM", "Sensors & relays"],
  },
  { title: "Creative", items: ["Premiere Pro", "AI tools", "LED art", "Guitar"] },
] as const;

/** Flat list used for schema.org `knowsAbout`. */
export const knowsAbout = [
  "Python",
  "C",
  "C++",
  "Java",
  "Next.js",
  "ESP32",
  "ESP32-C3",
  "ESP8266",
  "SIM800L",
  "WebSockets",
  "Nginx",
  "Backend development",
  "Internet of Things",
  "Embedded systems",
  "Artificial intelligence tools",
  "Adobe Premiere Pro",
  "Video editing",
  "LED art",
];

export const abs = (path = "/") => new URL(path, site.url).toString();
