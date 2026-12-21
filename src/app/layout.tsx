import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./tatraphoto.css";
import Script from "next/script";
import { siteConfig } from "@/lib/site";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const ogImage = {
  url: "/aboutkep2.jpg",
  width: 5379,
  height: 3586,
  alt: "Tátrai Levente — fotós és videós munka",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.role}`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.studio,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.studio,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "hu_HU",
    siteName: siteConfig.studio,
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
    url: siteConfig.url,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
    images: [ogImage.url],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteConfig.url}/#person`,
      name: siteConfig.name,
      url: siteConfig.url,
      image: `${siteConfig.url}/aboutkep2.jpg`,
      jobTitle: "Fotós és videós",
      email: `mailto:${siteConfig.email}`,
      description: siteConfig.description,
      knowsAbout: [
        "Fotózás",
        "Videózás",
        "Short form videó",
        "Utómunka",
        "Brand videó",
      ],
    },
    {
      "@type": "ProfessionalService",
      "@id": `${siteConfig.url}/#studio`,
      name: siteConfig.studio,
      url: siteConfig.url,
      image: `${siteConfig.url}/aboutkep2.jpg`,
      email: siteConfig.email,
      description: siteConfig.description,
      founder: { "@id": `${siteConfig.url}/#person` },
      areaServed: { "@type": "Country", name: "Magyarország" },
      serviceType: [
        "Fotózás",
        "Videózás",
        "Short form videógyártás",
        "Kisfilm készítés",
        "Utómunka",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.studio,
      description: siteConfig.description,
      inLanguage: "hu-HU",
      publisher: { "@id": `${siteConfig.url}/#studio` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hu" suppressHydrationWarning>
      <body
        id="top"
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
        <Script src="/script.js?v=4" strategy="lazyOnload" />
      </body>
    </html>
  );
}
