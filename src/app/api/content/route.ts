import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { extractContent } from "@/lib/discovery/extractor";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { url, title } = body;

  if (!url) {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "URL is required" } },
      { status: 400 }
    );
  }

  // Check if already exists
  const existing = await prisma.content.findUnique({ where: { url } });
  if (existing) {
    return NextResponse.json(existing);
  }

  // Fetch and extract content
  const extracted = await extractContent(url);

  const content = await prisma.content.create({
    data: {
      title: title ?? extracted.title ?? "Untitled",
      url,
      sourceType: "MANUAL",
      summary: extracted.excerpt ?? null,
      rawText: extracted.text ?? null,
      depthLevel: 1,
    },
  });

  return NextResponse.json(content, { status: 201 });
}
