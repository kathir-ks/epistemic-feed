import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getProviderForTask, getDefaultConfig } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { conversationId, contentId, nodeId, message } = body;

  if (!message) {
    return new Response(
      JSON.stringify({
        error: { code: "BAD_REQUEST", message: "message is required" },
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Get or create conversation
  let conversation;
  if (conversationId) {
    conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
  }

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: {
        contentId: contentId ?? null,
        nodeId: nodeId ?? null,
        title: message.slice(0, 100),
      },
      include: { messages: true },
    });
  }

  // Save user message
  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: "USER",
      content: message,
    },
  });

  // Build context
  let systemPrompt =
    "You are a knowledgeable tutor helping the user learn deeply about topics. " +
    "Provide clear, technical explanations. Use examples when helpful. " +
    "If the question relates to content the user is reading, reference it.";

  if (contentId) {
    const content = await prisma.content.findUnique({ where: { id: contentId } });
    if (content) {
      systemPrompt += `\n\nThe user is reading: "${content.title}"\n`;
      if (content.summary) systemPrompt += `Summary: ${content.summary}\n`;
      if (content.rawText)
        systemPrompt += `Content excerpt: ${content.rawText.slice(0, 2000)}\n`;
    }
  }

  if (nodeId) {
    const node = await prisma.knowledgeNode.findUnique({ where: { id: nodeId } });
    if (node) {
      systemPrompt += `\n\nThe user is asking about: "${node.name}"`;
      if (node.description) systemPrompt += ` - ${node.description}`;
    }
  }

  // Build message history
  const messages = conversation.messages.map((m) => ({
    role: m.role.toLowerCase() as "user" | "assistant",
    content: m.content,
  }));
  messages.push({ role: "user", content: message });

  // Stream response
  const config = getDefaultConfig();
  const provider = getProviderForTask("chat", config);

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({ type: "conversation", id: conversation.id })}\n\n`
        )
      );

      let fullResponse = "";

      try {
        for await (const chunk of provider.stream({
          system: systemPrompt,
          messages,
        })) {
          if (chunk.content) {
            fullResponse += chunk.content;
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ type: "delta", content: chunk.content })}\n\n`
              )
            );
          }
        }

        // Save assistant message
        const saved = await prisma.message.create({
          data: {
            conversationId: conversation.id,
            role: "ASSISTANT",
            content: fullResponse,
          },
        });

        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "done", messageId: saved.id })}\n\n`
          )
        );
      } catch (error) {
        const errMsg =
          error instanceof Error ? error.message : "Unknown error";
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "error", message: errMsg })}\n\n`
          )
        );
      }

      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
