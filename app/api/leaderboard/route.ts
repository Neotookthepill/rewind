import { NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/runs";
import { utcToday } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") === "all" ? "all" : "day";
  const board = await getLeaderboard(scope, utcToday());
  return NextResponse.json(board);
}
