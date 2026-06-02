import { NextRequest, NextResponse } from "next/server";
import { runAnalysis } from "@/lib/analyze";
import type { AnalyzeRequest } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<AnalyzeRequest>;
    const content = (body.content || "").trim();
    if (!content) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }
    if (content.length > 20000) {
      return NextResponse.json(
        { error: "Content too long. Limit to 20,000 characters for the MVP." },
        { status: 413 }
      );
    }
    const mode = body.mode === "live" ? "live" : "demo";
    const result = await runAnalysis({ content, source: body.source, mode });
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
