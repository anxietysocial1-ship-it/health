"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircleHeart, Send, Sparkles } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { answer, type AssistantReply } from "@/lib/assistant/engine";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  kind?: AssistantReply["kind"];
  suggestions?: string[];
  pending?: boolean;
}

const KIND_META: Record<AssistantReply["kind"], { tone: BadgeTone; label: string }> = {
  informational: { tone: "sky", label: "Informational" },
  wellness: { tone: "mint", label: "Wellness suggestion" },
  consult: { tone: "amber", label: "Discuss with a clinician" },
};

const OPENERS = [
  "How is my blood pressure trending?",
  "Explain my last blood test",
  "What medicines do I take today?",
  "Which specialist should I see for cholesterol?",
];

/**
 * Sphere — grounded in the user's own record. Milestone 1 runs the
 * deterministic engine tier; Milestone 3 streams an LLM behind the same UI.
 */
export default function AssistantPage() {
  const { t } = useI18n();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const nextId = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    const userMsg: ChatMessage = { id: nextId.current++, role: "user", text: q };
    const pendingId = nextId.current++;
    setMessages((prev) => [...prev, userMsg, { id: pendingId, role: "assistant", text: "", pending: true }]);
    setInput("");
    // Small delay keeps the thinking state legible and matches the future streaming UX.
    window.setTimeout(() => {
      const reply = answer(q);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === pendingId
            ? { ...m, pending: false, text: reply.text, kind: reply.kind, suggestions: reply.suggestions }
            : m,
        ),
      );
    }, 450);
  };

  const lastSuggestions =
    [...messages].reverse().find((m) => m.role === "assistant" && !m.pending)?.suggestions ?? OPENERS;

  return (
    <div className="flex min-h-[calc(100vh-9rem)] flex-col">
      <PageHeader
        title={t.nav.assistant}
        description="Sphere explains your record in plain language — reports, medicines, trends and appointments."
      />

      <div className="glass-card flex flex-1 flex-col overflow-hidden">
        <div
          className="flex-1 space-y-4 overflow-y-auto p-5"
          role="log"
          aria-live="polite"
          aria-label="Conversation"
        >
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--brand-sky)] to-[var(--brand-teal)] text-white shadow-lg">
                <MessageCircleHeart size={26} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-lg font-semibold">Hi, I&apos;m Sphere</h2>
              <p className="mt-1 max-w-sm text-sm text-[var(--ink-secondary)]">
                Ask me anything about your own health record. I explain — your doctors decide.
              </p>
            </div>
          )}

          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="flex justify-end">
                <p className="max-w-[80%] rounded-2xl rounded-br-md bg-[var(--ink-primary)] px-4 py-2.5 text-sm text-white">
                  {m.text}
                </p>
              </div>
            ) : (
              <div key={m.id} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--brand-sky)] to-[var(--brand-teal)] text-white"
                >
                  <Sparkles size={13} />
                </span>
                <div className="max-w-[80%] rounded-2xl rounded-tl-md border border-[var(--border-hairline)] bg-white/80 px-4 py-3">
                  {m.pending ? (
                    <span className="flex gap-1 py-1" aria-label="Sphere is thinking">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--ink-muted)]"
                          style={{ animationDelay: `${i * 120}ms` }}
                        />
                      ))}
                    </span>
                  ) : (
                    <>
                      {m.kind && (
                        <Badge tone={KIND_META[m.kind].tone} className="mb-2">
                          {KIND_META[m.kind].label}
                        </Badge>
                      )}
                      <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--ink-primary)]">
                        {m.text}
                      </p>
                    </>
                  )}
                </div>
              </div>
            ),
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-[var(--border-hairline)] p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {lastSuggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ask(s)}
                className="rounded-full border border-[var(--border-hairline)] bg-white/70 px-3 py-1.5 text-xs text-[var(--ink-secondary)] transition-colors hover:border-[var(--brand-sky)] hover:text-[var(--ink-primary)]"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="assistant-input" className="sr-only">
              Ask Sphere a question
            </label>
            <input
              id="assistant-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your reports, medicines, trends…"
              className="flex-1 rounded-full border border-[var(--border-hairline)] bg-white px-4 py-2.5 text-sm outline-none transition-shadow focus:shadow-md"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full text-white transition-all",
                input.trim()
                  ? "bg-[var(--brand-sky)] hover:scale-105"
                  : "cursor-not-allowed bg-[var(--chart-axis)]",
              )}
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
          <p className="mt-2.5 text-center text-[11px] text-[var(--ink-muted)]">{t.common.aiDisclaimer}</p>
        </div>
      </div>
    </div>
  );
}
