import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const sources = await prisma.source.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(sources);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, type, url, crawlFrequency, config } = body;

  if (!name || !type || !url) {
    return NextResponse.json(
      {
        error: {
          code: "BAD_REQUEST",
          message: "name, type, and url are required",
        },
      },
      { status: 400 }
    );
  }

  const source = await prisma.source.create({
    data: {
      name,
      type,
      url,
      crawlFrequency: crawlFrequency ?? 360,
      config: config ? JSON.stringify(config) : null,
    },
  });

  return NextResponse.json(source, { status: 201 });
}
