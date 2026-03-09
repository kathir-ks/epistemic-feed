import { extractContent } from "./extractor";
import { prisma } from "@/lib/db";

export interface SnowballOptions {
  maxDepth: number;
  maxPages: number;
  rateLimitMs: number;
}

const defaultOptions: SnowballOptions = {
  maxDepth: 2,
  maxPages: 10,
  rateLimitMs: 1000,
};

export async function snowballCrawl(
  startUrl: string,
  options: Partial<SnowballOptions> = {}
): Promise<string[]> {
  const opts = { ...defaultOptions, ...options };
  const visited = new Set<string>();
  const discovered: string[] = [];
  const queue: Array<{ url: string; depth: number }> = [
    { url: startUrl, depth: 0 },
  ];

  while (queue.length > 0 && discovered.length < opts.maxPages) {
    const item = queue.shift();
    if (!item) break;

    const { url, depth } = item;

    if (visited.has(url)) continue;
    visited.add(url);

    // Skip if already in our content store
    const existing = await prisma.content.findUnique({
      where: { url },
      select: { id: true },
    });
    if (existing) continue;

    try {
      const extracted = await extractContent(url);

      // Index the content
      await prisma.content.create({
        data: {
          title: extracted.title ?? "Untitled",
          url,
          sourceType: "ARTICLE",
          summary: extracted.excerpt,
          rawText: extracted.text?.slice(0, 50000) ?? null,
          depthLevel: 1,
        },
      });

      discovered.push(url);

      // Follow links if within depth limit
      if (depth < opts.maxDepth && extracted.links.length > 0) {
        const linksToFollow = extracted.links
          .filter((link) => !visited.has(link))
          .slice(0, 10); // cap links per page

        for (const link of linksToFollow) {
          queue.push({ url: link, depth: depth + 1 });
        }
      }

      // Rate limit
      await new Promise((resolve) => setTimeout(resolve, opts.rateLimitMs));
    } catch {
      // Skip URLs that fail to fetch/parse
      continue;
    }
  }

  return discovered;
}
