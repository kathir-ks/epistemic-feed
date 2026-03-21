import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { SearxngClient } from "@/lib/discovery/searxng";
import { snowballCrawl } from "@/lib/discovery/snowball";
import { crawlRssSource } from "@/lib/discovery/rss";
import { crawlWikipediaSource } from "@/lib/discovery/wikipedia";
import { generateFeed } from "@/lib/discovery/feed-generator";

export async function GET() {
  const sources = await prisma.source.findMany({
    where: { active: true },
    select: { id: true, type: true, lastCrawledAt: true },
  });

  const totalContent = await prisma.content.count();
  const pendingFeed = await prisma.feedItem.count({ where: { served: false } });

  const searxng = new SearxngClient(
    process.env.SEARXNG_URL ?? "http://localhost:8080"
  );
  const searxngAvailable = await searxng.isAvailable();

  return NextResponse.json({
    activeSources: sources.length,
    totalContent,
    pendingFeed,
    searxngAvailable,
    sources,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { tier } = body;

  let result: { indexed: number; feedGenerated: number } = {
    indexed: 0,
    feedGenerated: 0,
  };

  switch (tier) {
    case "structured": {
      // Crawl all active RSS sources
      const rssSources = await prisma.source.findMany({
        where: { active: true, type: "RSS" },
      });
      for (const source of rssSources) {
        result.indexed += await crawlRssSource(source.id);
      }

      // Crawl all active Wikipedia sources
      const wikiSources = await prisma.source.findMany({
        where: { active: true, type: "WIKIPEDIA" },
      });
      for (const source of wikiSources) {
        result.indexed += await crawlWikipediaSource(source.id);
      }
      break;
    }
    case "searxng": {
      const searxng = new SearxngClient(
        process.env.SEARXNG_URL ?? "http://localhost:8080"
      );
      // Get top knowledge nodes for query generation
      const topNodes = await prisma.knowledgeNode.findMany({
        orderBy: { strength: "desc" },
        take: 5,
      });
      for (const node of topNodes) {
        const results = await searxng.search({ query: node.name });
        for (const r of results.slice(0, 5)) {
          const existing = await prisma.content.findUnique({
            where: { url: r.url },
            select: { id: true },
          });
          if (!existing) {
            try {
              await prisma.content.create({
                data: {
                  title: r.title,
                  url: r.url,
                  sourceType: "ARTICLE",
                  summary: r.content?.slice(0, 500) ?? null,
                  depthLevel: 1,
                },
              });
              result.indexed++;
            } catch {
              // skip duplicates
            }
          }
        }
      }
      break;
    }
    case "snowball": {
      // Pick recent high-quality content and follow its links
      const recentContent = await prisma.content.findMany({
        where: { quality: { gt: 0.5 } },
        orderBy: { createdAt: "desc" },
        take: 3,
      });
      for (const content of recentContent) {
        const discovered = await snowballCrawl(content.url, {
          maxDepth: 2,
          maxPages: 5,
        });
        result.indexed += discovered.length;
      }
      break;
    }
    default:
      return NextResponse.json(
        { error: { code: "BAD_REQUEST", message: "Invalid tier" } },
        { status: 400 }
      );
  }

  // Regenerate feed after discovery
  result.feedGenerated = await generateFeed();

  return NextResponse.json(result);
}
