"use client";

import { useState, useRef, useEffect } from "react";
import type { Message } from "@prisma/client";

interface ChatPanelProps {
  contentId: string;
  conversationId: string | null;
  initialMessages: Message[];
}

export function ChatPanel({
  contentId,
  conversationId: initialConversationId,
  initialMessages,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<
    Array<{ role: string; content: string }>
  >(initialMessages.map((m) => ({ role: m.role, content: m.content })));
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(initialConversationId);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "USER", content: userMessage }]);
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          contentId,
          message: userMessage,
        }),
      });

      if (!res.ok) throw new Error("Chat request failed");

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let assistantContent = "";
      setMessages((prev) => [...prev, { role: "ASSISTANT", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        const lines = text.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = JSON.parse(line.slice(6));

          if (data.type === "conversation") {
            setConversationId(data.id);
          } else if (data.type === "delta") {
            assistantContent += data.content;
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                role: "ASSISTANT",
                content: assistantContent,
              };
              return updated;
            });
          }
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "ASSISTANT", content: "Sorry, something went wrong." },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <div className="p-4 border-b border-border">
        <h2 className="text-sm font-semibold">Ask a Question</h2>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-auto p-4 space-y-4">
        {messages.length === 0 && (
          <p className="text-sm text-muted text-center mt-8">
            Ask a question about this content to dive deeper.
          </p>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`text-sm ${
              msg.role === "USER"
                ? "text-foreground"
                : "text-muted"
            }`}
          >
            <span className="text-xs font-semibold uppercase tracking-wide block mb-1">
              {msg.role === "USER" ? "You" : "AI"}
            </span>
            <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
          </div>
        ))}
        {isLoading && messages[messages.length - 1]?.content === "" && (
          <div className="text-sm text-muted animate-pulse">Thinking...</div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-border">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a follow-up question..."
            className="flex-1 bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 py-2 bg-accent text-white rounded text-sm hover:bg-accent-hover disabled:opacity-50 transition-colors"
          >
            Send
          </button>
        </div>
      </form>
    </>
  );
}
