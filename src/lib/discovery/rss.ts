import Parser from "rss-parser";
import { prisma } from "@/lib/db";
import { extractContent } from "./extractor";

const parser = new Parser();

export async function crawlRssSource(sourceId: string): Promise<number> {
  const source = await prisma.source.findUnique({ where: { id: sourceId } });
  if (!source || source.type !== "RSS") return 0;

  const feed = await parser.parseURL(source.url);
  let indexed = 0;

  for (const item of feed.items) {
    const url = item.link;
    if (!url) continue;

    // Skip if already indexed
    const existing = await prisma.content.findUnique({
      where: { url },
      select: { id: true },
    });
    if (existing) continue;

    try {
      const extracted = await extractContent(url);

      await prisma.content.create({
        data: {
          title: item.title ?? extracted.title ?? "Untitled",
          url,
          sourceId: source.id,
          sourceType: "ARTICLE",
          summary:
            item.contentSnippet?.slice(0, 500) ?? extracted.excerpt ?? null,
          rawText: extracted.text?.slice(0, 50000) ?? null,
          depthLevel: 1,
        },
      });

      indexed++;
    } catch {
      // Skip items that fail to fetch
      continue;
    }
  }

  // Update last crawled timestamp
  await prisma.source.update({
    where: { id: sourceId },
    data: { lastCrawledAt: new Date() },
  });

  return indexed;
}
