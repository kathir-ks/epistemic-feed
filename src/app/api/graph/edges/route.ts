import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { sourceId, targetId, type, weight } = body;

  if (!sourceId || !targetId || !type) {
    return NextResponse.json(
      {
        error: {
          code: "BAD_REQUEST",
          message: "sourceId, targetId, and type are required",
        },
      },
      { status: 400 }
    );
  }

  const edge = await prisma.knowledgeEdge.upsert({
    where: {
      sourceId_targetId_type: { sourceId, targetId, type },
    },
    update: { weight: weight ?? 0.5 },
    create: {
      sourceId,
      targetId,
      type,
      weight: weight ?? 0.5,
    },
  });

  return NextResponse.json(edge, { status: 201 });
}
