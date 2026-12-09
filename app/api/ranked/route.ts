import { NextResponse } from "next/server";
import { closeRanked, rankedRecord, rankedStanding, startRanked } from "@/lib/ranked";

export const dynamic = "force-dynamic";

const clean = (v: unknown) => String(v ?? "").toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 18);

export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }

  if (body.action === "close") {
    const call = await closeRanked(String(body.id ?? ""));
    if (!call) return NextResponse.json({ error: "Unknown call" }, { status: 404 });
    const [record, standing] = await Promise.all([rankedRecord(call.handle), rankedStanding(call.handle)]);
    return NextResponse.json({ call, record, standing });
  }

  const handle = clean(body.handle);
  if (!handle) return NextResponse.json({ error: "A handle is required" }, { status: 400 });
  const call = await startRanked({
    handle,
    assetId: String(body.assetId ?? "bitcoin"),
    side: body.side === "down" ? "down" : "up",
    seconds: Math.min(60, Math.max(5, Number(body.seconds) || 12)),
  });
  if (!call) return NextResponse.json({ error: "Market unavailable" }, { status: 502 });
  const standing = await rankedStanding(handle);
  return NextResponse.json({ call, standing });
}
