import { prisma } from "@/lib/db";
import { GraphView } from "@/components/graph/graph-view";

export default async function GraphPage() {
  const [nodes, edges] = await Promise.all([
    prisma.knowledgeNode.findMany(),
    prisma.knowledgeEdge.findMany(),
  ]);

  return (
    <div className="h-screen flex flex-col">
      <div className="p-6 border-b border-border">
        <h1 className="text-2xl font-bold">Knowledge Graph</h1>
        <p className="text-sm text-muted mt-1">
          {nodes.length} nodes, {edges.length} connections
        </p>
      </div>

      {nodes.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-muted">
          <div className="text-center">
            <p className="text-lg mb-2">No knowledge nodes yet</p>
            <p className="text-sm">
              Your knowledge graph will grow as you read content and interact
              with the feed.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1">
          <GraphView nodes={nodes} edges={edges} />
        </div>
      )}
    </div>
  );
}
