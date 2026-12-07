import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CHAT_MAX_MESSAGE_CHARS } from "../config";
import type { ChatMessage } from "../types";
import { CloseIcon, LeafIcon } from "./Icons";

interface Props {
  open: boolean;
  openToken: number;
  contextKey: string;
  initialPrompt: string;
  onClose: () => void;
  onSend: (messages: ChatMessage[]) => Promise<string>;
}

function MarkdownAnswer({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
        ul: ({ children }) => (
          <ul className="mb-3 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="mb-3 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>
        ),
        li: ({ children }) => <li className="pl-1">{children}</li>,
        h1: ({ children }) => (
          <h1 className="mb-2 mt-4 text-base font-bold first:mt-0">{children}</h1>
        ),
        h2: ({ children }) => (
          <h2 className="mb-2 mt-4 text-sm font-bold first:mt-0">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="mb-2 mt-3 text-sm font-semibold first:mt-0">{children}</h3>
        ),
        strong: ({ children }) => <strong className="font-bold">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
        blockquote: ({ children }) => (
          <blockquote className="my-3 border-l-2 border-[#b8cdb8] pl-3 italic text-[#627468]">
            {children}
          </blockquote>
        ),
        a: ({ children, href }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#246b49] underline underline-offset-2"
          >
            {children}
          </a>
        ),
        code: ({ children }) => (
          <code className="rounded bg-[#f0f3ed] px-1 py-0.5 font-mono text-[0.9em]">
            {children}
          </code>
        ),
        pre: ({ children }) => (
          <pre className="my-3 overflow-x-auto rounded-lg bg-[#f0f3ed] p-3">{children}</pre>
        ),
        table: ({ children }) => (
          <div className="my-3 max-w-full overflow-x-auto rounded-lg border border-[#e2e7df]">
            <table className="min-w-full border-collapse text-left text-xs">{children}</table>
          </div>
        ),
        thead: ({ children }) => <thead className="bg-[#f1f5ee]">{children}</thead>,
        th: ({ children }) => (
          <th className="border-b border-[#e2e7df] px-3 py-2 font-bold text-[#365541]">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="border-b border-[#edf0eb] px-3 py-2 align-top text-[#4c6253]">
            {children}
          </td>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

export function ChatPanel({
  open,
  openToken,
  contextKey,
  initialPrompt,
  onClose,
  onSend,
}: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const requestGeneration = useRef(0);

  useEffect(() => {
    requestGeneration.current += 1;
    setMessages([]);
    setError(null);
    setSending(false);
  }, [contextKey]);

  useEffect(() => {
    if (open) {
      setDraft(initialPrompt);
      setError(null);
    }
  }, [open, openToken, initialPrompt]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending, open]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;

    const generation = requestGeneration.current;
    const previousMessages = messages;
    const nextMessages = [...previousMessages, { role: "user" as const, content }];
    setMessages(nextMessages);
    setDraft("");
    setError(null);
    setSending(true);
    try {
      const answer = await onSend(nextMessages);
      if (generation === requestGeneration.current) {
        setMessages([...nextMessages, { role: "assistant", content: answer }]);
      }
    } catch (caught) {
      if (generation === requestGeneration.current) {
        setMessages(previousMessages);
        setDraft(content);
        setError(
          caught instanceof Error
            ? caught.message
            : "The assistant could not answer right now. Please try again.",
        );
      }
    } finally {
      if (generation === requestGeneration.current) setSending(false);
    }
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-[#10251a]/40 backdrop-blur-[2px]"
      role="presentation"
      onMouseDown={(event) => event.currentTarget === event.target && onClose()}
    >
      <aside
        className="flex h-full w-full max-w-lg flex-col bg-[#fbfaf4] shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="growzone-chat-title"
      >
        <header className="flex items-center justify-between border-b border-[#e1e6dc] px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#e6f0e2] text-[#2c704b]">
              <LeafIcon className="size-5" />
            </span>
            <div>
              <h2 id="growzone-chat-title" className="text-lg font-bold text-[#193d2a]">
                Ask GrowZone
              </h2>
              <p className="text-xs text-[#7b897f]">Gardening guidance for your location</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-full border border-[#dfe4dc] bg-white text-[#4a6252]"
            aria-label="Close chat"
          >
            <CloseIcon className="size-5" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col">
          <div
            className="flex-1 space-y-4 overflow-y-auto px-5 py-6 sm:px-7"
            role="log"
            aria-live="polite"
            aria-label="Chat messages"
          >
            {messages.length === 0 && (
              <div className="mx-auto mt-10 max-w-sm text-center">
                <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#e8f0e4] text-[#397052]">
                  <LeafIcon className="size-7" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#294836]">
                  What would you like to grow?
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#748278]">
                  Ask about planting times, your garden plan, or a plant you’re considering.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {["What can I plant now?", "Why wait on tomatoes?", "What grows in shade?"].map(
                    (prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => setDraft(prompt)}
                        className="rounded-full border border-[#dce4d8] bg-white px-3 py-2 text-xs font-semibold text-[#42604b] transition hover:border-[#9eb49f]"
                      >
                        {prompt}
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}
            {messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                  message.role === "user"
                    ? "ml-auto whitespace-pre-wrap rounded-br-md bg-[#286747] text-white"
                    : "mr-auto rounded-bl-md border border-[#e2e7df] bg-white text-[#344e3d]"
                }`}
              >
                {message.role === "assistant" ? (
                  <MarkdownAnswer content={message.content} />
                ) : (
                  message.content
                )}
              </div>
            ))}
            {sending && (
              <div
                className="mr-auto rounded-2xl rounded-bl-md border border-[#e2e7df] bg-white px-4 py-3 text-sm text-[#748278]"
                aria-label="GrowZone is thinking"
              >
                Thinking…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-[#e1e6dc] bg-[#f7f6ef] px-5 py-4 sm:px-7">
            {error && (
              <p className="mb-3 rounded-xl border border-[#ead8cc] bg-[#fffaf4] px-3 py-2 text-sm text-[#80543d]">
                {error}
              </p>
            )}
            <form ref={formRef} onSubmit={submit}>
              <label htmlFor="growzone-chat-input" className="sr-only">
                Ask a gardening question
              </label>
              <div className="rounded-2xl border border-[#d9e1d7] bg-white p-2 shadow-sm focus-within:border-[#7aa084]">
                <textarea
                  id="growzone-chat-input"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleInputKeyDown}
                  maxLength={CHAT_MAX_MESSAGE_CHARS}
                  rows={3}
                  placeholder="Ask a gardening question…"
                  className="w-full resize-none bg-transparent px-2 py-1 text-sm leading-6 text-[#294836] outline-none placeholder:text-[#89968d]"
                />
                <div className="flex items-center justify-between gap-3 px-2 pb-1">
                  <span className="text-[11px] text-[#8b978e]">
                    {draft.length}/{CHAT_MAX_MESSAGE_CHARS} characters
                  </span>
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="rounded-xl bg-[#1e6542] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#174f34] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {sending ? "Sending…" : "Send"}
                  </button>
                </div>
              </div>
              <p className="mt-3 text-center text-[11px] leading-5 text-[#7b897f]">
                AI-generated guidance. Check with your local extension office; local conditions
                can vary.
              </p>
            </form>
          </div>
        </div>
      </aside>
    </div>
  );
}
