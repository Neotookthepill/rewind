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
  // the paper navigation belonged to the previous design: the cockpit brings its own
  const bare = true;
  if (bare) return null;
  return (
    <>
      <Nav />
      <MobileCta />
    </>
  );
}
