/**
 * Site-wide identity and settings.
 * Edit this file to change your name, links, contact details or availability.
 *
 * A link set to `null` is shown as "pending" text instead of a broken link.
 */

export type SocialLink = {
  label: string;
  handle: string;
  href: string | null;
};

export const site = {
  /** Name used in metadata, the About section and the footer. */
  fullName: "Muhammad Raffay",
  /** Display name, used in the hero and the logo. */
  displayName: "Muhammad Raffay",
  shortName: "MR",
  role: "Computer Science Undergraduate",
  identity: [
    "Aspiring Software Engineer",
    "AI & Robotics Enthusiast",
    "Embedded Systems Developer",
    "Problem Solver",
  ],
  tagline: "Building intelligent things.",
  description:
    "Computer Science student exploring the intersection of software, artificial intelligence, robotics, and embedded systems.",

  /** Public base URL. Set NEXT_PUBLIC_SITE_URL in your hosting dashboard. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),

  location: {
    city: "Lahore",
    country: "Pakistan",
    coords: "31.52°N 74.36°E",
    timeZone: "Asia/Karachi",
  },

  availability: {
    open: true,
    label: "Open to internships & collaborations",
  },

  contact: {
    email: "m.raffay17.3.8@gmail.com",
    phone: "+92 329 7976923",
    phoneHref: "tel:+923297976923",
    /**
     * The site is public. Keep this false unless you want the number
     * visible to everyone (and to scrapers).
     */
    showPhone: false,
    /**
     * Optional form backend (Formspree, Web3Forms, your own route…).
     * Without it the form opens the visitor's email app with the message filled in.
     */
    formEndpoint: process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? null,
  },

  socials: [
    {
      label: "GitHub",
      handle: "@mraffay1738-cloud",
      href: "https://github.com/mraffay1738-cloud",
    },
    {
      label: "LinkedIn",
      handle: "Muhammad Raffay",
      href: "https://www.linkedin.com/in/muhammad-raffay-2b2aa6455",
    },
    { label: "Hackster", handle: "Profile link pending", href: null },
  ] satisfies SocialLink[],

  nav: [
    { label: "About", href: "/#about", index: "01" },
    { label: "Skills", href: "/#skills", index: "02" },
    { label: "Projects", href: "/#projects", index: "03" },
    { label: "Education", href: "/#education", index: "04" },
    { label: "Contact", href: "/#contact", index: "05" },
  ],
} as const;

export type Site = typeof site;
