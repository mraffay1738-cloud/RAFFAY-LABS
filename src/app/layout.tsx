import type { Metadata, Viewport } from "next";
import { Inter_Tight, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import { site } from "@/config/site";
import { BootSequence } from "@/components/layout/BootSequence";
import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const title = `${site.displayName} | ${site.tagline.replace(".", "")}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s | ${site.displayName}` },
  description: `${site.displayName}: ${site.description} Projects in embedded systems, AI-powered robotics and web development.`,
  applicationName: `${site.displayName} Portfolio`,
  authors: [{ name: site.fullName }],
  keywords: [
    site.displayName,
    "Computer Science student",
    "UET Lahore",
    "ESP32",
    "Embedded systems",
    "Robotics",
    "AI",
    "Portfolio",
  ],
  openGraph: {
    type: "website",
    siteName: `${site.displayName}: Portfolio`,
    title,
    description: site.description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description: site.description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#f1ece1",
};

/* Hides the boot sequence for repeat visits in this tab (runs before paint). */
const bootScript = `try{if(sessionStorage.getItem('rs-booted')){document.documentElement.classList.add('no-boot')}sessionStorage.setItem('rs-booted','1')}catch(e){}`;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.fullName,
  jobTitle: site.role,
  url: site.url,
  email: `mailto:${site.contact.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "University of Engineering and Technology, Lahore (KSK Campus)",
  },
  sameAs: site.socials.flatMap((s) => (s.href ? [s.href] : [])),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${jetbrains.variable} ${instrument.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="min-h-dvh bg-paper text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <BootSequence />
        {children}
      </body>
    </html>
  );
}
