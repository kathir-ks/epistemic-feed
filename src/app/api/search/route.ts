import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q");
  const type = req.nextUrl.searchParams.get("type") ?? "all";
  const limit = parseInt(req.nextUrl.searchParams.get("limit") ?? "20", 10);

  if (!q) {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "q parameter is required" } },
      { status: 400 }
    );
  }

  const results: { content?: unknown[]; nodes?: unknown[] } = {};

  if (type === "all" || type === "content") {
    results.content = await prisma.content.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { summary: { contains: q } },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  if (type === "all" || type === "nodes") {
    results.nodes = await prisma.knowledgeNode.findMany({
      where: {
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
        ],
      },
      take: limit,
    });
  }

  return NextResponse.json(results);
}
