import { prisma } from "@/lib/db";

interface FeedConfig {
  interestRatio: number;
  adjacentRatio: number;
  serendipitousRatio: number;
  totalItems: number;
}

const defaultConfig: FeedConfig = {
  interestRatio: 70,
  adjacentRatio: 15,
  serendipitousRatio: 15,
  totalItems: 20,
};

export async function generateFeed(
  config: Partial<FeedConfig> = {}
): Promise<number> {
  const cfg = { ...defaultConfig, ...config };

  // Get all content not yet in the feed
  const unfedContent = await prisma.content.findMany({
    where: {
      feedItems: { none: {} },
    },
    include: {
      nodeLinks: {
        include: { node: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  if (unfedContent.length === 0) return 0;

  // Get user's strong interest nodes
  const strongNodes = await prisma.knowledgeNode.findMany({
    where: { strength: { gt: 0.2 } },
    orderBy: { strength: "desc" },
    take: 50,
  });

  const strongNodeIds = new Set(strongNodes.map((n) => n.id));

  // Get adjacent node IDs (one hop from strong nodes)
  const adjacentEdges = await prisma.knowledgeEdge.findMany({
    where: {
      OR: [
        { sourceId: { in: [...strongNodeIds] } },
        { targetId: { in: [...strongNodeIds] } },
      ],
    },
  });

  const adjacentNodeIds = new Set<string>();
  for (const edge of adjacentEdges) {
    if (!strongNodeIds.has(edge.sourceId)) adjacentNodeIds.add(edge.sourceId);
    if (!strongNodeIds.has(edge.targetId)) adjacentNodeIds.add(edge.targetId);
  }

  // Categorize content
  const interest: typeof unfedContent = [];
  const adjacent: typeof unfedContent = [];
  const serendipitous: typeof unfedContent = [];

  for (const content of unfedContent) {
    const linkedNodeIds = content.nodeLinks.map((nl) => nl.nodeId);

    if (linkedNodeIds.some((id) => strongNodeIds.has(id))) {
      interest.push(content);
    } else if (linkedNodeIds.some((id) => adjacentNodeIds.has(id))) {
      adjacent.push(content);
    } else {
      serendipitous.push(content);
    }
  }

  // Calculate counts for each category
  const interestCount = Math.round(
    (cfg.interestRatio / 100) * cfg.totalItems
  );
  const adjacentCount = Math.round(
    (cfg.adjacentRatio / 100) * cfg.totalItems
  );
  const serendipitousCount = cfg.totalItems - interestCount - adjacentCount;

  // Build feed items
  const feedItems: Array<{
    contentId: string;
    relevanceScore: number;
    noveltyScore: number;
    category: string;
  }> = [];

  // Helper to add items from a category
  function addItems(
    pool: typeof unfedContent,
    count: number,
    category: string
  ) {
    const selected = pool.slice(0, count);
    for (const content of selected) {
      const linkedStrength =
        content.nodeLinks.reduce((sum, nl) => sum + nl.node.strength, 0) /
        Math.max(content.nodeLinks.length, 1);

      feedItems.push({
        contentId: content.id,
        relevanceScore: category === "INTEREST" ? 0.7 + linkedStrength * 0.3 : category === "ADJACENT" ? 0.4 + linkedStrength * 0.3 : 0.2,
        noveltyScore: category === "SERENDIPITOUS" ? 0.9 : category === "ADJACENT" ? 0.6 : 0.3,
        category,
      });
    }
  }

  addItems(interest, interestCount, "INTEREST");
  addItems(adjacent, adjacentCount, "ADJACENT");
  addItems(serendipitous, serendipitousCount, "SERENDIPITOUS");

  // Insert feed items
  if (feedItems.length > 0) {
    await prisma.feedItem.createMany({ data: feedItems });
  }

  return feedItems.length;
}
