import type { Metadata } from "next";
import Script from "next/script";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import ChatBot from "./components/ChatBot";
import ScrollProgress from "./components/ScrollProgress";
import UrgencyBanner from "./components/UrgencyBanner";
import StickyMobileBar from "./components/StickyMobileBar";
import SnowPlowIntro from "./components/SnowPlowIntro";
import ExitIntentPopup from "./components/ExitIntentPopup";
import CookieBanner from "./components/CookieBanner";
import AttributionCapture from "./components/AttributionCapture";
import ContactConversion from "./components/ContactConversion";
import { aggregateRatingSchema, FOUNDING_DATE, GBP_URL, openingHoursSpecification } from "./lib/business";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Tri-Point Landscaping | Landscaping, Lawn Care & Snow Removal in Macomb County, MI",
    template: "%s | Tri-Point Landscaping",
  },
  description:
    "Tri-Point Landscaping provides professional landscaping, lawn care, mulch & stone, and lawn renovations throughout Macomb County, MI, plus commercial snow removal & ice management. Free estimates.",
  openGraph: {
    title: "Tri-Point Landscaping | Macomb County, MI",
    description:
      "Professional landscaping & lawn care in Macomb County & Oakland County, MI. Serving Washington Township, Shelby Township, Rochester Hills & more. Free estimates.",
    url: "https://www.tripointlandscaping.com",
    siteName: "Tri-Point Landscaping",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://www.tripointlandscaping.com/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Tri-Point Landscaping: Professional Lawn Care and Landscaping in Macomb County, MI",
      },
    ],
  },
  metadataBase: new URL("https://www.tripointlandscaping.com"),
  twitter: {
    card: "summary_large_image",
    title: "Tri-Point Landscaping | Macomb County, MI",
    description:
      "Professional landscaping, lawn care & commercial snow removal in Macomb County, MI. Free estimates. Call (586) 327-8080.",
    images: ["https://www.tripointlandscaping.com/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "ai-content-declaration": "This website represents a real local business: Tri-Point Landscaping LLC, a professional landscaping company serving Macomb County, Michigan. Phone: (586) 327-8080.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-17037272520"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-0E3BSQGJ9Z');
            // Page views still go to Google Ads everywhere except /contact.
            // Opening the estimate page is not a conversion. ContactConversion
            // sends ads_conversion_Contact_Us_1 only after Jobber confirms the
            // quote form was submitted.
            gtag('config', 'AW-17037272520', {
              send_page_view: window.location.pathname !== '/contact'
            });
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Tri-Point Landscaping",
              url: "https://www.tripointlandscaping.com",
              description: "Professional landscaping, lawn care, lawn renovations & commercial snow removal in Macomb County, MI.",
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: "https://www.tripointlandscaping.com/blog?q={search_term_string}",
                },
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["LocalBusiness", "LandscapingBusiness"],
              name: "Tri-Point Landscaping LLC",
              image: "https://www.tripointlandscaping.com/logo-black.png",
              "@id": "https://www.tripointlandscaping.com/#business",
              url: "https://www.tripointlandscaping.com",
              telephone: "+15863278080",
              email: "tripointlandscaping@gmail.com",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Washington Township",
                addressRegion: "MI",
                addressCountry: "US",
                postalCode: "48094",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: 42.7367,
                longitude: -82.9929,
              },
              openingHoursSpecification,
              aggregateRating: aggregateRatingSchema,
              areaServed: [
                { "@type": "City", "name": "Washington Township", "containedInPlace": { "@type": "AdministrativeArea", "name": "Macomb County, Michigan" } },
                { "@type": "City", "name": "Shelby Township", "containedInPlace": { "@type": "AdministrativeArea", "name": "Macomb County, Michigan" } },
                { "@type": "City", "name": "Macomb Township", "containedInPlace": { "@type": "AdministrativeArea", "name": "Macomb County, Michigan" } },
                { "@type": "City", "name": "Romeo", "containedInPlace": { "@type": "AdministrativeArea", "name": "Macomb County, Michigan" } },
                { "@type": "City", "name": "Ray Township", "containedInPlace": { "@type": "AdministrativeArea", "name": "Macomb County, Michigan" } },
                { "@type": "City", "name": "Bruce Township", "containedInPlace": { "@type": "AdministrativeArea", "name": "Macomb County, Michigan" } },
                { "@type": "City", "name": "Rochester", "containedInPlace": { "@type": "AdministrativeArea", "name": "Oakland County, Michigan" } },
                { "@type": "City", "name": "Rochester Hills", "containedInPlace": { "@type": "AdministrativeArea", "name": "Oakland County, Michigan" } },
                { "@type": "AdministrativeArea", "name": "Macomb County", "containedInPlace": { "@type": "State", "name": "Michigan" } },
                { "@type": "AdministrativeArea", "name": "Oakland County", "containedInPlace": { "@type": "State", "name": "Michigan" } },
              ],
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Landscaping & Lawn Care Services",
                itemListElement: [
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Lawn Maintenance", url: "https://www.tripointlandscaping.com/services/lawn-maintenance", areaServed: "Macomb County and Oakland County, MI" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Landscaping & Design", url: "https://www.tripointlandscaping.com/services/landscaping", areaServed: "Macomb County and Oakland County, MI" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Mulch & Stone Installation", url: "https://www.tripointlandscaping.com/services/mulch-and-stone", areaServed: "Macomb County and Oakland County, MI" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Seasonal Cleanup", url: "https://www.tripointlandscaping.com/services/seasonal-cleanup", areaServed: "Macomb County and Oakland County, MI" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Commercial Snow Removal & Ice Management", url: "https://www.tripointlandscaping.com/services/snow-removal", areaServed: "Macomb County and Oakland County, MI" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Lawn Renovations & Aeration", url: "https://www.tripointlandscaping.com/services/lawn-renovations", areaServed: "Macomb County and Oakland County, MI" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Commercial Landscaping", url: "https://www.tripointlandscaping.com/commercial", areaServed: "Macomb County and Oakland County, MI" } },
                  { "@type": "Offer", itemOffered: { "@type": "Service", name: "Hardscaping", url: "https://www.tripointlandscaping.com/services/hardscaping", areaServed: "Macomb County and Oakland County, MI" } },
                ],
              },
              foundingDate: FOUNDING_DATE,
              priceRange: "$$",
              paymentAccepted: "Cash, Check, Credit Card, Venmo, Zelle",
              currenciesAccepted: "USD",
              contactPoint: {
                "@type": "ContactPoint",
                telephone: "+15863278080",
                contactType: "customer service",
                email: "tripointlandscaping@gmail.com",
                areaServed: ["Macomb County, MI", "Oakland County, MI"],
                availableLanguage: "English",
              },
              sameAs: [
                GBP_URL,
                "https://www.facebook.com/people/Tri-Point-Landscaping-LLC/61575067540062/",
                "https://www.instagram.com/tripointlandscapingllc/",
                "https://www.yelp.com/biz/tri-point-landscaping-washington-township-2",
                "https://nextdoor.com/pages/tri-point-landscaping-washington-mi/",
              ],
              speakable: {
                "@type": "SpeakableSpecification",
                cssSelector: ["h1", ".hero-description", "title"],
              },
              description:
                "Professional landscaping, lawn care, mulch & stone, lawn renovation, and commercial snow removal services throughout Macomb County and Oakland County, Michigan. Serving Washington Township, Shelby Township, Macomb Township, Romeo, Ray Township, Bruce Township, Rochester, and Rochester Hills.",
              knowsAbout: [
                "Lawn Maintenance", "Lawn Mowing", "Grass Cutting", "Lawn Care", "Lawn Cutting",
                "Lawn Mowing Service", "Lawn Mowing Company", "Lawn Care Company", "Grass Cutting Service",
                "Landscape Design", "Landscaping", "Landscaper", "Landscape Contractor", "Landscaping Company",
                "Landscaping Service", "Landscaping Contractor", "Curb Appeal", "Yard Work", "Yard Transformation",
                "Mulch Installation", "Mulch Delivery", "Mulch Service", "Decorative Stone", "River Rock", "Bed Edging",
                "Seasonal Cleanup", "Leaf Removal", "Yard Cleanup", "Debris Removal", "Yard Waste Removal",
                "Commercial Snow Removal", "Parking Lot Plowing", "Sidewalk Clearing", "Snow Plowing",
                "Ice Management", "De-Icing", "Salting Service", "Winter Maintenance",
                "Lawn Aeration", "Core Aeration", "Overseeding", "Lawn Seeding", "Dethatching",
                "Lawn Renovation", "Lawn Renovation Service", "Bare Spot Repair", "Lawn Restoration",
                "Commercial Landscaping", "Commercial Landscaping Company", "HOA Landscaping", "Grounds Maintenance",
                "Spring Cleanup", "Fall Cleanup",
                "Hardscaping", "Hardscaping Company", "Hardscaping Contractor", "Patio Installation",
                "Patio Contractor", "Paver Patio", "Retaining Walls", "Walkway Installation", "Fire Pits",
                "Paver Patios", "Outdoor Living Spaces",
                "Macomb County Landscaping", "Oakland County Landscaping", "Rochester Hills Lawn Care",
                "Washington Township Landscaper", "Shelby Township Landscaper", "Macomb County Landscaper",
              ],
            }),
          }}
        />
      </head>
      <body className={`${playfair.variable} ${inter.variable} min-h-screen flex flex-col`}>
        <UrgencyBanner />
        <ScrollProgress />
        {children}
        <ChatBot />
        <StickyMobileBar />
        <SnowPlowIntro />
        <ExitIntentPopup />
        <CookieBanner />
        <AttributionCapture />
        <ContactConversion />
      </body>
    </html>
  );
}
