import { prisma } from "@/lib/db";
import { SourcesView } from "@/components/sources-view";

export default async function SourcesPage() {
  const sources = await prisma.source.findMany({
    orderBy: { createdAt: "desc" },
  });

  const stats = {
    totalContent: await prisma.content.count(),
    pendingFeed: await prisma.feedItem.count({ where: { served: false } }),
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Content Sources</h1>
      <SourcesView sources={sources} stats={stats} />
    </div>
  );
}
