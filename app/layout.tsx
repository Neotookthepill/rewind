import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";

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
      <body>
        <Nav />
        <main>{children}</main>
      </body>
    </html>
  );
}
