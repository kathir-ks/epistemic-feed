import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import slugify from "slugify";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const type = searchParams.get("type");
  const rootId = searchParams.get("rootId");

  if (rootId) {
    // Return subgraph around a node
    const node = await prisma.knowledgeNode.findUnique({
      where: { id: rootId },
      include: {
        children: true,
        outgoingEdges: { include: { target: true } },
        incomingEdges: { include: { source: true } },
      },
    });
    return NextResponse.json(node);
  }

  const nodes = await prisma.knowledgeNode.findMany({
    where: type ? { type } : {},
    orderBy: { strength: "desc" },
  });

  const edges = await prisma.knowledgeEdge.findMany();

  return NextResponse.json({ nodes, edges });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, type, description, parentId, depthLevel } = body;

  if (!name || !type) {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "name and type are required" } },
      { status: 400 }
    );
  }

  const slug = slugify(name, { lower: true, strict: true });

  const node = await prisma.knowledgeNode.upsert({
    where: { slug },
    update: { description, parentId, depthLevel },
    create: {
      name,
      slug,
      type,
      description: description ?? null,
      parentId: parentId ?? null,
      depthLevel: depthLevel ?? 1,
    },
  });

  return NextResponse.json(node, { status: 201 });
}
