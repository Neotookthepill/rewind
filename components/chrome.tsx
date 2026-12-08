"use client";

import { usePathname } from "next/navigation";
import { Nav } from "./Nav";
import { MobileCta } from "./MobileCta";

/**
 * The cockpit and the landing bring their own chrome; the editorial pages
 * keep the paper navigation.
 */
export function Chrome() {
  const pathname = usePathname();
  const bare = pathname === "/" || pathname.startsWith("/terminal") || pathname.startsWith("/live") || pathname.startsWith("/run");
  if (bare) return null;
  return (
    <>
      <Nav />
      <MobileCta />
    </>
  );
}
