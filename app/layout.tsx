import type { Metadata } from "next";
import "./globals.css";
import { Atmosphere } from "@/components/atmosphere";
import { Nav } from "@/components/Nav";
import { MobileCta } from "@/components/MobileCta";

export const metadata: Metadata = {
  title: "Rewind — prove you can trade",
  description:
    "One 90-second run a day on real market history. Scored on decision quality, anchored on Solana. Data by Coingecko API.",
  openGraph: {
    title: "Rewind — prove you can trade",
    description:
      "One 90-second run a day on real market history. Scored on decision quality, anchored on Solana.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script
          // Only hide reveal blocks when JS is available, so no-JS and crawlers see content.
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body className="theme-paper">
        <Atmosphere />
        <Nav />
        <main>{children}</main>
        <MobileCta />
      </body>
    </html>
  );
}
