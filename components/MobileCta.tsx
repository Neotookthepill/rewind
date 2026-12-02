"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Persistent thumb-reach CTA on small screens. Hidden inside the game itself. */
export function MobileCta() {
  const pathname = usePathname();
  if (pathname.startsWith("/play") || pathname.startsWith("/r/")) return null;

  return (
    <div className="mobile-cta">
      <div className="mobile-cta-inner">
        <div>
          <div className="mobile-cta-label">Today&apos;s run</div>
          <div className="mobile-cta-sub">90 seconds · free</div>
        </div>
        <Link href="/play" className="btn btn-primary btn-sm">
          Play →
        </Link>
      </div>
    </div>
  );
}
