import { NextResponse } from "next/server";
import { HttpError, submitRun } from "@/lib/runs";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      handle?: string;
      date?: string;
      decisions?: number[];
    };

    if (!body.handle || !body.date || !Array.isArray(body.decisions)) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const result = await submitRun({
      handle: body.handle,
      date: body.date,
      decisions: body.decisions,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("submit failed", error);
    return NextResponse.json({ error: "Could not save the run" }, { status: 500 });
  }
}
