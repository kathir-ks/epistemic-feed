"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Content, KnowledgeNode } from "@prisma/client";

interface ExploreViewProps {
  initialQuery: string;
  content: Content[];
  nodes: KnowledgeNode[];
}

export function ExploreView({ initialQuery, content, nodes }: ExploreViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [ingestUrl, setIngestUrl] = useState("");
  const [ingesting, setIngesting] = useState(false);
  const router = useRouter();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/explore?q=${encodeURIComponent(query.trim())}`);
    }
  }

  async function handleIngest(e: React.FormEvent) {
    e.preventDefault();
    if (!ingestUrl.trim() || ingesting) return;

    setIngesting(true);
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: ingestUrl.trim() }),
      });
      if (res.ok) {
        setIngestUrl("");
        router.refresh();
      }
    } finally {
      setIngesting(false);
    }
  }

  return (
    <div>
      {/* Search */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search content and concepts..."
            className="flex-1 bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-accent text-white rounded text-sm hover:bg-accent-hover"
          >
            Search
          </button>
        </div>
      </form>

      {/* Manual ingest */}
      <form onSubmit={handleIngest} className="mb-8">
        <label className="text-xs text-muted block mb-2">
          Paste a URL to add to your knowledge base
        </label>
        <div className="flex gap-2">
          <input
            type="url"
            value={ingestUrl}
            onChange={(e) => setIngestUrl(e.target.value)}
            placeholder="https://example.com/article"
            className="flex-1 bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
          />
          <button
            type="submit"
            disabled={ingesting}
            className="px-4 py-2 bg-card border border-border rounded text-sm hover:border-accent/50 disabled:opacity-50"
          >
            {ingesting ? "Adding..." : "Add"}
          </button>
        </div>
      </form>

      {/* Results */}
      {initialQuery && (
        <>
          {nodes.length > 0 && (
            <div className="mb-8">
              <h2 className="text-sm font-semibold text-muted uppercase tracking-wide mb-3">
                Concepts ({nodes.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                {nodes.map((node) => (
                  <a
                    key={node.id}
                    href={`/graph?node=${node.id}`}
                    className="px-3 py-1.5 rounded-full border border-border text-sm text-muted hover:text-foreground hover:border-accent/50 transition-colors"
                  >
                    {node.name}
                    <span className="ml-2 text-xs opacity-60">
                      {(node.strength * 100).toFixed(0)}%
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {content.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted uppercase tracking-wide mb-3">
                Content ({content.length})
              </h2>
              <div className="space-y-3">
                {content.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-4 border border-border rounded-lg hover:border-accent/50 transition-colors"
                  >
                    <h3 className="text-sm font-semibold mb-1">{item.title}</h3>
                    {item.summary && (
                      <p className="text-xs text-muted line-clamp-2">
                        {item.summary}
                      </p>
                    )}
                    <div className="flex gap-2 mt-2 text-xs text-muted">
                      <span>{item.sourceType.toLowerCase()}</span>
                      <span>depth {item.depthLevel}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {nodes.length === 0 && content.length === 0 && (
            <p className="text-sm text-muted text-center py-8">
              No results found for &quot;{initialQuery}&quot;
            </p>
          )}
        </>
      )}
    </div>
  );
}
