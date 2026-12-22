import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LawnQuoteClient from "./LawnQuoteClient";

export const metadata: Metadata = {
  title: "Weekly lawn estimate test",
  description: "Hidden test page for a weekly lawn mowing estimate.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function LawnQuotePage() {
  const mapsKeyPresent = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-white">
        <section className="max-w-2xl mx-auto px-5 sm:px-6 py-10 sm:py-14 pb-28">
          <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#2C5F2E" }}>
            Hidden test page
          </p>
          <h1
            style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3"
          >
            See a weekly mowing estimate
          </h1>
          <p className="text-gray-600 leading-relaxed mb-6">
            Tri-Point Landscaping is locally owned. Enter the property address and we will estimate
            weekly mowing from the county lot size, the building outline, and a driveway, patio, and
            bed allowance.
          </p>

          <div className="border-l-4 p-4 mb-8" style={{ borderColor: "#2C5F2E", backgroundColor: "#f5f0e8" }}>
            <p className="font-semibold text-gray-900 mb-1">
              First month free (your first 4 mows) with a full-season commitment.
            </p>
            <p className="text-gray-700 text-sm leading-relaxed">
              For new customers signing by April 1, with a card on file and a signed season agreement.
            </p>
            <p className="text-gray-600 text-sm mt-2">
              If you cancel before the season ends, the free mows are billed.
            </p>
          </div>

          <LawnQuoteClient mapsKeyPresent={mapsKeyPresent} />
        </section>
      </main>
      <Footer />
    </>
  );
}
