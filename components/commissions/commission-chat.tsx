"use client";

import { useEffect, useRef, useState } from "react";

export type ChatMessage = {
  id: string;
  sender: "owner" | "client";
  body: string;
  created_at: string;
};

export function CommissionChat({
  endpoint,
  viewer,
  initialMessages,
}: {
  endpoint: string;
  viewer: "owner" | "client";
  initialMessages: ChatMessage[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    let active = true;

    async function poll() {
      if (document.hidden) return;
      try {
        const response = await fetch(endpoint, { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as { messages?: ChatMessage[] };
        if (active && data.messages) setMessages(data.messages);
      } catch {
        // Keep the last good list; the next poll may recover.
      }
    }

    const timer = window.setInterval(poll, 7000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [endpoint]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;

    setBusy(true);
    setError(null);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = (await response.json()) as {
        message?: ChatMessage;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Could not send the message.");
        return;
      }
      if (data.message) setMessages((current) => [...current, data.message!]);
      setText("");
    } catch {
      setError("Could not send the message.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-card border border-ink/10 bg-cream-light">
      <div className="border-b border-ink/10 px-5 py-3">
        <h2 className="font-serif text-xl">
          {viewer === "owner" ? "Conversation" : "Messages with the studio"}
        </h2>
      </div>

      <div
        className="max-h-96 space-y-3 overflow-y-auto px-5 py-4"
        role="log"
        aria-live="polite"
        aria-label="Messages"
      >
        {messages.length === 0 ? (
          <p className="text-sm text-warmgray">
            No messages yet. Ask a question or add a detail.
          </p>
        ) : (
          messages.map((message) => {
            const mine = message.sender === viewer;
            return (
              <div
                key={message.id}
                className={mine ? "flex justify-end" : "flex justify-start"}
              >
                <div
                  className={
                    mine
                      ? "max-w-[85%] rounded-card rounded-br-sm bg-terracotta px-4 py-2 text-sm text-cream"
                      : "max-w-[85%] rounded-card rounded-bl-sm bg-cream px-4 py-2 text-sm"
                  }
                >
                  <span className="sr-only">
                    {message.sender === "owner" ? "Studio" : "Client"}:
                  </span>
                  <p className="whitespace-pre-line">{message.body}</p>
                  <p
                    className={
                      mine
                        ? "mt-1 text-[11px] text-cream"
                        : "mt-1 text-[11px] text-warmgray"
                    }
                  >
                    {new Date(message.created_at).toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottom} />
      </div>

      <form onSubmit={send} className="border-t border-ink/10 p-4">
        <label htmlFor="chat-message" className="sr-only">
          Message
        </label>
        <textarea
          id="chat-message"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="Write a message…"
          className="w-full rounded-xl border border-ink/60 bg-cream px-3 py-2 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/30"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm text-red-800">
            {error}
          </p>
          <button
            type="submit"
            disabled={busy || !text.trim()}
            className="rounded-pill bg-ink px-5 py-2 text-sm font-semibold text-cream disabled:opacity-60"
          >
            {busy ? "Sending…" : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
}
