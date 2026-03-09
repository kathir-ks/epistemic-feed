# Knowledge Graph Design

## Overview

The knowledge graph is the central data structure of epistemic-feed. It
represents what the user knows, how well they know it, and how ideas
connect across domains. It drives feed curation, content discovery, and
personalized AI responses.

## Structure

The graph is a directed, weighted, hierarchical network of KnowledgeNodes
connected by KnowledgeEdges.

### Node Types

**TOPIC** - Broad domain areas
- Examples: "Operating Systems", "Thermodynamics", "Information Theory"
- Act as clusters/regions in the graph
- Depth level is typically 1

**CONCEPT** - Specific ideas within or across topics
- Examples: "Virtual Memory", "Carnot Cycle", "Shannon Entropy"
- Belong to a topic via parentId (hierarchy)
- Can link to concepts in other topics (cross-domain edges)
- Depth levels vary: 1, 2, or 3

### Hierarchy Example

```
Operating Systems (TOPIC, depth 1)
  +-- Process Management (CONCEPT, depth 1)
  |     +-- Context Switching (CONCEPT, depth 2)
  |     +-- Scheduling Algorithms (CONCEPT, depth 2)
  |           +-- CFS (Completely Fair Scheduler) (CONCEPT, depth 3)
  +-- Memory Management (CONCEPT, depth 1)
  |     +-- Virtual Memory (CONCEPT, depth 2)
  |           +-- Page Tables (CONCEPT, depth 3)
  |           +-- TLB (CONCEPT, depth 3)
  |                 +-- TLB Shootdown (CONCEPT, depth 3)
  +-- File Systems (CONCEPT, depth 1)

Thermodynamics (TOPIC, depth 1)
  +-- Entropy (CONCEPT, depth 1)
  |     +-- Boltzmann Entropy (CONCEPT, depth 2)
  +-- Heat Engines (CONCEPT, depth 1)
        +-- Carnot Cycle (CONCEPT, depth 2)
```

### Edge Types

| Type         | Meaning                          | Example                               |
| ------------ | -------------------------------- | ------------------------------------- |
| RELATES_TO   | General conceptual relationship  | Entropy <-> Shannon Entropy           |
| PREREQUISITE | Must understand A before B       | Linear Algebra -> Machine Learning    |
| PART_OF      | A is a component/aspect of B     | Page Tables -> Virtual Memory         |
| APPLIES_TO   | A is applied in the context of B | Navier-Stokes -> Rocket Engine Design |

### Node Strength

Each node has a `strength` value (0.0 - 1.0) representing how well the
user knows this concept. It is updated based on:

- **Reading content** about it: +0.05 per article read
- **Deep diving**: +0.10 when user asks follow-up questions
- **Time decay**: strength slowly decreases over time if not reinforced
- **Manual adjustment**: user can mark concepts as "known" or "want to learn"

Strength influences:
- Feed scoring (stronger nodes = less novel content about them)
- AI explanations (assumes knowledge of strong concepts)
- Discovery queries (weak but connected nodes = knowledge gaps to fill)

## Graph Operations

### Adding Nodes
When new content is processed, AI extracts concepts. For each concept:
1. Check if a matching node exists (fuzzy name matching + AI confirmation)
2. If exists: strengthen the node, add content link
3. If new: create node, determine parent topic, suggest edges to existing nodes

### Adding Edges
AI suggests connections when:
- A new node is added (suggest edges to existing nodes)
- User reads content covering multiple concepts (strengthen/create edges between them)
- Periodically, AI reviews the graph and suggests missing connections

Edge suggestions from AI are tagged `aiGenerated: true`. In the future,
these could require user approval. For now, they're auto-added since it's
a single-user system.

### Graph Queries
Common queries the system needs to perform:

1. **Neighborhood**: given a node, find all connected nodes within N hops
2. **Cluster detection**: find groups of densely connected nodes (topics)
3. **Bridges**: find cross-domain connections
4. **Weak spots**: find nodes with low strength that are prerequisites for strong nodes
5. **Growth frontier**: find the edges of the graph where discovery should focus

### Graph Visualization
The `/graph` page renders an interactive graph using a force-directed layout:
- Nodes sized by strength
- Edges colored by type
- Clusters naturally form by topic
- Click a node to see its content, connections, and ask questions
- Zoom in/out to navigate between topic-level and concept-level views

## Graph Maintenance

### Merging Duplicates
AI periodically scans for nodes that represent the same concept under
different names (e.g., "ML" and "Machine Learning") and suggests merges.

### Pruning
Nodes with zero content links, zero strength, and no edges may be pruned
after a configurable period.

### Rebalancing Depth
As the user learns more, a concept initially at depth 2 might warrant
sub-concepts at depth 3. AI can suggest splitting a node into sub-concepts
when the user has enough content at that level.
