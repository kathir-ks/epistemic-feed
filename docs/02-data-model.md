# Data Model

## Entity Relationship Diagram

```
KnowledgeNode (topic/concept)
    |--- 1:N ---> KnowledgeNode (parent/child hierarchy)
    |--- M:N ---> KnowledgeNode (via KnowledgeEdge, cross-links)
    |--- M:N ---> Content (via ContentNode)

Content
    |--- 1:N ---> FeedItem
    |--- 1:N ---> Interaction
    |--- 1:N ---> Conversation

Conversation
    |--- 1:N ---> Message

Source
    |--- 1:N ---> Content
```

## Entities

### KnowledgeNode

Unified entity for both topics and concepts. Topics are high-level groupings
(e.g., "Operating Systems"), concepts are specific ideas within them
(e.g., "Virtual Memory", "TLB Shootdown"). They form a hierarchy via
`parentId` and connect across domains via `KnowledgeEdge`.

| Field       | Type     | Description                                      |
| ----------- | -------- | ------------------------------------------------ |
| id          | String   | Primary key (cuid)                               |
| name        | String   | Display name ("Virtual Memory")                  |
| slug        | String   | URL-safe identifier ("virtual-memory")           |
| description | String?  | Brief description or AI-generated summary        |
| type        | Enum     | TOPIC or CONCEPT                                 |
| depthLevel  | Int      | 1 = broad, 2 = intermediate, 3 = deep            |
| strength    | Float    | 0.0 - 1.0, how well the user knows this          |
| parentId    | String?  | Self-reference for hierarchy                     |
| createdAt   | DateTime | When this node was created                       |
| updatedAt   | DateTime | Last updated                                     |

### KnowledgeEdge

Weighted, typed edges between knowledge nodes. These represent relationships
like "relates to", "is prerequisite for", "is part of", or "applies to".

| Field    | Type   | Description                                         |
| -------- | ------ | --------------------------------------------------- |
| id       | String | Primary key                                         |
| sourceId | String | FK to KnowledgeNode                                 |
| targetId | String | FK to KnowledgeNode                                 |
| type     | Enum   | RELATES_TO, PREREQUISITE, PART_OF, APPLIES_TO       |
| weight   | Float  | 0.0 - 1.0, strength of the connection               |
| aiGenerated | Boolean | Whether this edge was created by AI              |
| createdAt | DateTime |                                                   |

### Content

An indexed piece of content from the internet or manually ingested. Stores
the original URL, a summary, extracted text, and metadata.

| Field       | Type     | Description                                      |
| ----------- | -------- | ------------------------------------------------ |
| id          | String   | Primary key                                      |
| title       | String   | Content title                                    |
| url         | String   | Original URL (unique)                            |
| sourceId    | String?  | FK to Source (null if manually added)             |
| sourceType  | Enum     | ARTICLE, PAPER, VIDEO, WIKI, FORUM, MANUAL       |
| summary     | String?  | AI-generated summary                             |
| rawText     | String?  | Extracted text content                            |
| depthLevel  | Int      | 1 = introductory, 2 = intermediate, 3 = advanced |
| quality     | Float?   | AI-assessed quality score (0.0 - 1.0)            |
| aiGenerated | Boolean  | Whether this content was AI-generated             |
| metadata    | Json?    | Flexible metadata (author, date, tags, etc.)     |
| createdAt   | DateTime |                                                   |
| updatedAt   | DateTime |                                                   |

### ContentNode (join table)

Links Content to KnowledgeNodes. A single article may cover multiple concepts.

| Field     | Type   | Description              |
| --------- | ------ | ------------------------ |
| contentId | String | FK to Content            |
| nodeId    | String | FK to KnowledgeNode      |
| relevance | Float  | How relevant (0.0 - 1.0) |

### FeedItem

A scored, categorized content item ready to appear in the user's feed.
Generated periodically by the feed generation pipeline.

| Field          | Type     | Description                                    |
| -------------- | -------- | ---------------------------------------------- |
| id             | String   | Primary key                                    |
| contentId      | String   | FK to Content                                  |
| relevanceScore | Float    | How relevant to user's interests (0.0 - 1.0)   |
| noveltyScore   | Float    | How new/unfamiliar this is (0.0 - 1.0)         |
| category       | Enum     | INTEREST, ADJACENT, SERENDIPITOUS              |
| served         | Boolean  | Whether this has been shown to the user         |
| createdAt      | DateTime |                                                 |

### Interaction

Tracks user engagement with content. Used to update the knowledge graph
and refine future feed scoring.

| Field     | Type     | Description                                       |
| --------- | -------- | ------------------------------------------------- |
| id        | String   | Primary key                                       |
| contentId | String   | FK to Content                                     |
| action    | Enum     | READ, SKIPPED, BOOKMARKED, DEEP_DIVED, DISMISSED  |
| duration  | Int?     | Time spent in seconds                              |
| createdAt | DateTime |                                                    |

### Conversation

A Q&A thread attached to a specific content item or knowledge node.
Enables follow-up learning questions.

| Field     | Type     | Description                           |
| --------- | -------- | ------------------------------------- |
| id        | String   | Primary key                           |
| contentId | String?  | FK to Content (if about a feed item)  |
| nodeId    | String?  | FK to KnowledgeNode (if about a concept) |
| title     | String?  | Conversation title                    |
| createdAt | DateTime |                                        |

### Message

Individual messages within a conversation.

| Field          | Type     | Description                    |
| -------------- | -------- | ------------------------------ |
| id             | String   | Primary key                    |
| conversationId | String   | FK to Conversation             |
| role           | Enum     | USER or ASSISTANT              |
| content        | String   | Message text                   |
| createdAt      | DateTime |                                 |

### Source

A configured content source that the crawler monitors.

| Field          | Type     | Description                                    |
| -------------- | -------- | ---------------------------------------------- |
| id             | String   | Primary key                                    |
| name           | String   | Display name ("Eli Bendersky's Blog")          |
| type           | Enum     | RSS, YOUTUBE, ARXIV, REDDIT, HACKERNEWS, WEB   |
| url            | String   | Source URL or feed URL                         |
| config         | Json?    | Source-specific config (selectors, filters)     |
| crawlFrequency | Int      | Minutes between crawls                         |
| lastCrawledAt  | DateTime?|                                                 |
| active         | Boolean  | Whether this source is enabled                 |
| createdAt      | DateTime |                                                 |

## Indexes

- KnowledgeNode: unique on `slug`, index on `type`, `parentId`
- KnowledgeEdge: unique on `(sourceId, targetId, type)`, index on `sourceId`, `targetId`
- Content: unique on `url`, index on `sourceType`, `depthLevel`
- FeedItem: index on `served`, `category`, `createdAt`
- Interaction: index on `contentId`, `action`, `createdAt`
- Source: index on `type`, `active`
