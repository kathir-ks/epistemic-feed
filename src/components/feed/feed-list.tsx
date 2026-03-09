"use client";

import type { FeedItem, Content, ContentNode, KnowledgeNode } from "@prisma/client";

type FeedItemWithContent = FeedItem & {
  content: Content & {
    nodeLinks: (ContentNode & { node: KnowledgeNode })[];
  };
};

const categoryColors: Record<string, string> = {
  INTEREST: "bg-interest/20 text-interest",
  ADJACENT: "bg-adjacent/20 text-adjacent",
  SERENDIPITOUS: "bg-serendipitous/20 text-serendipitous",
};

const depthLabels: Record<number, { label: string; color: string }> = {
  1: { label: "L1", color: "bg-depth-1/20 text-depth-1" },
  2: { label: "L2", color: "bg-depth-2/20 text-depth-2" },
  3: { label: "L3", color: "bg-depth-3/20 text-depth-3" },
};

export function FeedList({ items }: { items: FeedItemWithContent[] }) {
  return (
    <div className="flex flex-col gap-4">
      {items.map((item) => (
        <FeedCard key={item.id} item={item} />
      ))}
    </div>
  );
}

function FeedCard({ item }: { item: FeedItemWithContent }) {
  const { content } = item;
  const depth = depthLabels[content.depthLevel] ?? depthLabels[1];
  const categoryClass = categoryColors[item.category] ?? categoryColors.INTEREST;

  return (
    <a
      href={`/feed/${item.id}`}
      className="block border border-border rounded-lg p-5 bg-card hover:border-accent/50 transition-colors"
    >
      <div className="flex items-center gap-2 mb-3 text-xs">
        <span className={`px-2 py-0.5 rounded ${depth.color}`}>
          {depth.label}
        </span>
        <span className={`px-2 py-0.5 rounded ${categoryClass}`}>
          {item.category.toLowerCase()}
        </span>
        <span className="text-muted ml-auto">{content.sourceType.toLowerCase()}</span>
      </div>

      <h2 className="text-base font-semibold mb-2">{content.title}</h2>

      {content.summary && (
        <p className="text-sm text-muted mb-3 line-clamp-3">{content.summary}</p>
      )}

      {content.nodeLinks.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {content.nodeLinks.map(({ node }) => (
            <span
              key={node.id}
              className="text-xs px-2 py-0.5 rounded bg-border text-muted"
            >
              {node.name}
            </span>
          ))}
        </div>
      )}
    </a>
  );
}
