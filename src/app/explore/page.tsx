import { prisma } from "@/lib/db";
import { ExploreView } from "@/components/explore-view";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  let content: Awaited<ReturnType<typeof prisma.content.findMany>> = [];
  let nodes: Awaited<ReturnType<typeof prisma.knowledgeNode.findMany>> = [];

  if (q) {
    [content, nodes] = await Promise.all([
      prisma.content.findMany({
        where: {
          OR: [
            { title: { contains: q } },
            { summary: { contains: q } },
          ],
        },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      prisma.knowledgeNode.findMany({
        where: {
          OR: [
            { name: { contains: q } },
            { description: { contains: q } },
          ],
        },
        take: 10,
      }),
    ]);
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Explore</h1>
      <ExploreView initialQuery={q ?? ""} content={content} nodes={nodes} />
    </div>
  );
}
