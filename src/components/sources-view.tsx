"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Source } from "@prisma/client";

interface SourcesViewProps {
  sources: Source[];
  stats: { totalContent: number; pendingFeed: number };
}

const sourceTypes = ["RSS", "YOUTUBE", "ARXIV", "REDDIT", "HACKERNEWS", "WEB", "WIKIPEDIA"] as const;

export function SourcesView({ sources, stats }: SourcesViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<string>("RSS");
  const [url, setUrl] = useState("");
  const [frequency, setFrequency] = useState(360);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !url.trim() || saving) return;

    setSaving(true);
    try {
      const res = await fetch("/api/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          type,
          url: url.trim(),
          crawlFrequency: frequency,
        }),
      });
      if (res.ok) {
        setShowForm(false);
        setName("");
        setUrl("");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/sources/${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function handleToggle(id: string, active: boolean) {
    await fetch(`/api/sources/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    router.refresh();
  }

  return (
    <div>
      {/* Stats */}
      <div className="flex gap-4 mb-6 text-sm">
        <div className="px-4 py-3 border border-border rounded-lg">
          <div className="text-muted text-xs">Total Indexed</div>
          <div className="text-lg font-bold">{stats.totalContent}</div>
        </div>
        <div className="px-4 py-3 border border-border rounded-lg">
          <div className="text-muted text-xs">Pending in Feed</div>
          <div className="text-lg font-bold">{stats.pendingFeed}</div>
        </div>
        <div className="px-4 py-3 border border-border rounded-lg">
          <div className="text-muted text-xs">Active Sources</div>
          <div className="text-lg font-bold">
            {sources.filter((s) => s.active).length}
          </div>
        </div>
      </div>

      {/* Add button */}
      <button
        onClick={() => setShowForm(!showForm)}
        className="mb-4 px-4 py-2 bg-accent text-white rounded text-sm hover:bg-accent-hover"
      >
        {showForm ? "Cancel" : "+ Add Source"}
      </button>

      {/* Add form */}
      {showForm && (
        <form
          onSubmit={handleAdd}
          className="mb-6 p-4 border border-border rounded-lg space-y-3"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted block mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Source name"
                className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
              >
                {sourceTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-muted block mb-1">URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/feed.xml"
              className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="text-xs text-muted block mb-1">
              Crawl frequency (minutes)
            </label>
            <input
              type="number"
              value={frequency}
              onChange={(e) => setFrequency(Number(e.target.value))}
              min={30}
              className="w-32 bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-accent text-white rounded text-sm hover:bg-accent-hover disabled:opacity-50"
          >
            {saving ? "Adding..." : "Add Source"}
          </button>
        </form>
      )}

      {/* Source list */}
      <div className="space-y-2">
        {sources.map((source) => (
          <div
            key={source.id}
            className="flex items-center justify-between p-4 border border-border rounded-lg"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{source.name}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-border text-muted">
                  {source.type}
                </span>
                {!source.active && (
                  <span className="text-xs text-muted">(paused)</span>
                )}
              </div>
              <div className="text-xs text-muted mt-1">
                {source.url}
                {source.lastCrawledAt && (
                  <span className="ml-2">
                    Last crawled:{" "}
                    {new Date(source.lastCrawledAt).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleToggle(source.id, source.active)}
                className="text-xs px-3 py-1 rounded border border-border hover:border-accent/50"
              >
                {source.active ? "Pause" : "Resume"}
              </button>
              <button
                onClick={() => handleDelete(source.id)}
                className="text-xs px-3 py-1 rounded border border-border text-red-400 hover:border-red-400/50"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {sources.length === 0 && (
          <p className="text-sm text-muted text-center py-8">
            No sources configured. Add one to start discovering content.
          </p>
        )}
      </div>
    </div>
  );
}
