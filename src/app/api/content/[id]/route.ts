import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const content = await prisma.content.findUnique({
    where: { id },
    include: {
      nodeLinks: { include: { node: true } },
      conversations: {
        include: { messages: { orderBy: { createdAt: "asc" } } },
      },
    },
  });

  if (!content) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Content not found" } },
      { status: 404 }
    );
  }

  return NextResponse.json(content);
}
