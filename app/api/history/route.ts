import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { audits } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
    const offset = parseInt(searchParams.get("offset") || "0");
    const urlFilter = searchParams.get("url");

    let query = db.select({
      id: audits.id,
      url: audits.url,
      overallScore: audits.overallScore,
      summary: audits.summary,
      createdAt: audits.createdAt,
    }).from(audits).orderBy(desc(audits.createdAt)).limit(limit).offset(offset);

    if (urlFilter) {
      query = query.where(eq(audits.normalizedUrl, urlFilter)) as any;
    }

    const results = await query;
    return NextResponse.json({ audits: results, limit, offset });
  } catch (error: any) {
    console.error("History error:", error);
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}
