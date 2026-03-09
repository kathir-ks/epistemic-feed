import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { ChatPanel } from "@/components/chat/chat-panel";

export default async function FeedDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const feedItem = await prisma.feedItem.findUnique({
    where: { id },
    include: {
      content: {
        include: {
          nodeLinks: { include: { node: true } },
          conversations: {
            include: { messages: { orderBy: { createdAt: "asc" } } },
            take: 1,
          },
        },
      },
    },
  });

  if (!feedItem) return notFound();

  // Mark as served
  if (!feedItem.served) {
    await prisma.feedItem.update({
      where: { id },
      data: { served: true },
    });
  }

  const { content } = feedItem;
  const conversation = content.conversations[0] ?? null;

  return (
    <div className="flex h-screen">
      {/* Content pane */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold mb-4">{content.title}</h1>

          <div className="flex items-center gap-3 mb-6 text-sm text-muted">
            <span>{content.sourceType.toLowerCase()}</span>
            <a
              href={content.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              View original
            </a>
          </div>

          {content.summary && (
            <div className="mb-6">
              <h2 className="text-sm font-semibold mb-2 text-muted uppercase tracking-wide">
                Summary
              </h2>
              <p className="text-sm leading-relaxed">{content.summary}</p>
            </div>
          )}

          {content.nodeLinks.length > 0 && (
            <div className="mb-6">
              <h2 className="text-sm font-semibold mb-2 text-muted uppercase tracking-wide">
                Related Concepts
              </h2>
              <div className="flex flex-wrap gap-2">
                {content.nodeLinks.map(({ node }) => (
                  <a
                    key={node.id}
                    href={`/graph?node=${node.id}`}
                    className="text-xs px-3 py-1 rounded-full border border-border text-muted hover:text-foreground hover:border-accent/50 transition-colors"
                  >
                    {node.name}
                  </a>
                ))}
              </div>
            </div>
          )}

          {content.rawText && (
            <div className="mt-8 border-t border-border pt-6">
              <h2 className="text-sm font-semibold mb-2 text-muted uppercase tracking-wide">
                Content
              </h2>
              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {content.rawText}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Chat pane */}
      <div className="w-96 border-l border-border flex flex-col bg-card">
        <ChatPanel
          contentId={content.id}
          conversationId={conversation?.id ?? null}
          initialMessages={conversation?.messages ?? []}
        />
      </div>
    </div>
  );
}
