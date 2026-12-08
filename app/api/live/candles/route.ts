import { NextResponse } from "next/server";
import { candlesFor } from "@/lib/live";

export const revalidate = 60;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "bitcoin";
  const raw = Number(searchParams.get("minutes") ?? 5);
  const minutes = raw === 60 ? 60 : raw === 15 ? 15 : 5;

  const candles = await candlesFor(id, minutes);
  return NextResponse.json({ candles });
}
