"use client";

import { useRef, useCallback } from "react";
import type { KnowledgeNode, KnowledgeEdge } from "@prisma/client";

// Dynamic import to avoid SSR issues with react-force-graph
import dynamic from "next/dynamic";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
}) as any;

interface GraphViewProps {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
}

const typeColors: Record<string, string> = {
  TOPIC: "#3b82f6",
  CONCEPT: "#22c55e",
};

const edgeColors: Record<string, string> = {
  RELATES_TO: "#4b5563",
  PREREQUISITE: "#f59e0b",
  PART_OF: "#6366f1",
  APPLIES_TO: "#ec4899",
};

export function GraphView({ nodes, edges }: GraphViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const graphData = {
    nodes: nodes.map((n) => ({
      id: n.id,
      name: n.name,
      type: n.type,
      strength: n.strength,
      depthLevel: n.depthLevel,
      val: Math.max(2, n.strength * 10 + (n.type === "TOPIC" ? 5 : 2)),
    })),
    links: edges.map((e) => ({
      source: e.sourceId,
      target: e.targetId,
      type: e.type,
      weight: e.weight,
    })),
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const nodeCanvasObject = useCallback(
    (node: any, ctx: CanvasRenderingContext2D) => {
      if (node.x === undefined || node.y === undefined) return;

      const size = (node.val ?? 3) * 1.5;
      const color = typeColors[node.type ?? "CONCEPT"] ?? "#6b7280";

      ctx.beginPath();
      ctx.arc(node.x, node.y, size, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();

      ctx.font = `${Math.max(3, size * 0.8)}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ededed";
      ctx.fillText(node.name ?? "", node.x, node.y + size + 6);
    },
    []
  );

  return (
    <div ref={containerRef} className="w-full h-full bg-background">
      <ForceGraph2D
        graphData={graphData}
        nodeCanvasObject={nodeCanvasObject}
        linkColor={(link: any) => edgeColors[link.type ?? "RELATES_TO"] ?? "#4b5563"}
        linkWidth={(link: any) => (link.weight ?? 0.5) * 2}
        backgroundColor="#0a0a0a"
        onNodeClick={(node: any) => {
          if (node.id) {
            window.location.href = `/graph?node=${node.id}`;
          }
        }}
      />
    </div>
  );
}
