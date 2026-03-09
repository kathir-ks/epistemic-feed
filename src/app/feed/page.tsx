import { prisma } from "@/lib/db";
import { FeedList } from "@/components/feed/feed-list";

export default async function FeedPage() {
  const feedItems = await prisma.feedItem.findMany({
    where: { served: false },
    include: {
      content: {
        include: {
          nodeLinks: {
            include: { node: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Feed</h1>
        <div className="flex gap-2 text-xs">
          <span className="px-2 py-1 rounded bg-interest/20 text-interest">Interest</span>
          <span className="px-2 py-1 rounded bg-adjacent/20 text-adjacent">Adjacent</span>
          <span className="px-2 py-1 rounded bg-serendipitous/20 text-serendipitous">Serendipitous</span>
        </div>
      </div>

      {feedItems.length === 0 ? (
        <EmptyFeed />
      ) : (
        <FeedList items={feedItems} />
      )}
    </div>
  );
}

function EmptyFeed() {
  return (
    <div className="text-center py-20 text-muted">
      <p className="text-lg mb-2">No feed items yet</p>
      <p className="text-sm">
        Add content sources in{" "}
        <a href="/sources" className="text-accent hover:underline">
          Sources
        </a>{" "}
        or paste a URL in{" "}
        <a href="/explore" className="text-accent hover:underline">
          Explore
        </a>{" "}
        to get started.
      </p>
    </div>
  );
}
