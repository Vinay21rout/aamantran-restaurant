import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileBottomBar } from "@/components/MobileBottomBar";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Aamantran Restaurant | Chakradhar Nagar, Raigarh",
    template: "%s | Aamantran Restaurant",
  },
  description:
    "Experience slow-cooked Dum Biryani, charcoal tandoori platters, and warm family dining at Aamantran Restaurant (आमंत्रण रेस्टोरेंट), Chakradhar Nagar, Raigarh. Explore our digital menu, scan table QR, or reserve your table.",
  keywords: [
    "Aamantran Restaurant",
    "Raigarh Restaurant",
    "Biryani in Raigarh",
    "Chakradhar Nagar Dining",
    "Chicken Chaap Lachha Paratha",
    "Family Restaurant Raigarh",
  ],
  openGraph: {
    title: "Aamantran Restaurant · Raigarh's Beloved Biryani & Family Dining",
    description:
      "3.9★ rated across 2,380+ Google reviews. Dine-in, Drive-through & No-contact delivery in Chakradhar Nagar, Raigarh.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${cormorant.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FFFBF5] text-[#1C1917] antialiased selection:bg-[#F97316]/20 selection:text-[#1C1917]">
        <Navbar />
        <main className="flex-1 pb-20 md:pb-0">{children}</main>
        <Footer />
        <MobileBottomBar />
      </body>
    </html>
  );
}
