# API Routes

## Overview

All API routes are under `/api/` using Next.js App Router route handlers.
Authentication is enforced via NextAuth middleware on all routes.

## Routes

### Feed

#### GET /api/feed
Returns the current feed items for the user.

Query params:
- `category`: INTEREST | ADJACENT | SERENDIPITOUS (optional, filter)
- `depth`: 1 | 2 | 3 (optional, filter)
- `limit`: number (default 20)
- `cursor`: string (pagination cursor)

Response:
```json
{
  "items": [
    {
      "id": "...",
      "content": {
        "id": "...",
        "title": "...",
        "url": "...",
        "summary": "...",
        "sourceType": "ARTICLE",
        "depthLevel": 2,
        "metadata": {}
      },
      "relevanceScore": 0.85,
      "noveltyScore": 0.6,
      "category": "INTEREST",
      "concepts": [
        { "id": "...", "name": "Virtual Memory", "type": "CONCEPT" }
      ]
    }
  ],
  "nextCursor": "..."
}
```

#### POST /api/feed/refresh
Triggers feed regeneration from the content store.

### Content

#### GET /api/content/[id]
Returns full content detail including related concepts and conversations.

#### POST /api/content
Manually ingest a piece of content.

Request:
```json
{
  "url": "https://example.com/article",
  "title": "Optional override title"
}
```

The system fetches the URL, extracts content, runs it through the
content processing pipeline, and returns the indexed content.

#### POST /api/content/[id]/interact
Record a user interaction with content.

Request:
```json
{
  "action": "READ" | "SKIPPED" | "BOOKMARKED" | "DEEP_DIVED" | "DISMISSED",
  "duration": 120
}
```

### Knowledge Graph

#### GET /api/graph
Returns the full knowledge graph (nodes + edges) for visualization.

Query params:
- `type`: TOPIC | CONCEPT (optional)
- `rootId`: string (optional, return subgraph around this node)
- `depth`: number (hops from rootId, default 2)

Response:
```json
{
  "nodes": [
    {
      "id": "...",
      "name": "Operating Systems",
      "type": "TOPIC",
      "depthLevel": 1,
      "strength": 0.7,
      "parentId": null
    }
  ],
  "edges": [
    {
      "id": "...",
      "sourceId": "...",
      "targetId": "...",
      "type": "RELATES_TO",
      "weight": 0.8
    }
  ]
}
```

#### POST /api/graph/nodes
Create or update a knowledge node.

#### DELETE /api/graph/nodes/[id]
Delete a knowledge node and its edges.

#### POST /api/graph/edges
Create or update a knowledge edge.

### Chat / Q&A

#### POST /api/chat
Send a message in a conversation and get an AI response.

Request:
```json
{
  "conversationId": "..." | null,
  "contentId": "..." | null,
  "nodeId": "..." | null,
  "message": "How does this relate to information theory?"
}
```

If `conversationId` is null, a new conversation is created.
Either `contentId` or `nodeId` provides context for the AI.

Response (streamed):
```
data: {"type": "conversation", "id": "..."}
data: {"type": "delta", "content": "The connection between..."}
data: {"type": "delta", "content": " entropy in thermodynamics"}
data: {"type": "done", "messageId": "..."}
```

#### GET /api/chat/[conversationId]
Returns conversation history.

### Sources

#### GET /api/sources
List all configured content sources.

#### POST /api/sources
Add a new content source.

Request:
```json
{
  "name": "Eli Bendersky's Blog",
  "type": "RSS",
  "url": "https://eli.thegreenplace.net/feeds/all.atom.xml",
  "crawlFrequency": 360,
  "config": {}
}
```

#### PUT /api/sources/[id]
Update a source configuration.

#### DELETE /api/sources/[id]
Remove a content source.

#### POST /api/sources/[id]/crawl
Manually trigger a crawl for a specific source.

### Discovery

#### GET /api/discovery/status
Returns the current state of the discovery pipeline (last run times,
items in queue, errors).

#### POST /api/discovery/trigger
Manually trigger a discovery run for a specific tier.

Request:
```json
{
  "tier": "structured" | "searxng" | "snowball"
}
```

### Search

#### GET /api/search
Full-text search across content and knowledge nodes.

Query params:
- `q`: search query string
- `type`: content | nodes | all (default all)
- `limit`: number

### Settings

#### GET /api/settings
Returns current app settings.

#### PUT /api/settings
Update app settings (AI providers, feed ratios, discovery config).

## Error Handling

All routes return standard error responses:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Content not found"
  }
}
```

HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad request (validation error)
- 401: Unauthorized
- 404: Not found
- 429: Rate limited
- 500: Internal server error
