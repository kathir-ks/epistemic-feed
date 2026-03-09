import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const category = searchParams.get("category");
  const depth = searchParams.get("depth");
  const limit = parseInt(searchParams.get("limit") ?? "20", 10);
  const cursor = searchParams.get("cursor");

  const where: Record<string, unknown> = { served: false };
  if (category) where.category = category;

  const feedItems = await prisma.feedItem.findMany({
    where: {
      ...where,
      ...(depth
        ? { content: { depthLevel: parseInt(depth, 10) } }
        : {}),
    },
    include: {
      content: {
        include: {
          nodeLinks: { include: { node: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  });

  const nextCursor =
    feedItems.length === limit ? feedItems[feedItems.length - 1]?.id : null;

  return NextResponse.json({ items: feedItems, nextCursor });
}
