"use client";

import { AnimatePresence, m } from "motion/react";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ASSISTANT_OPEN_EVENT } from "@/components/assistant/assistant-trigger";
import { greeting, suggestions, type AssistantReply } from "@/lib/assistant";
import { converse, emptyMemory, type Memory } from "@/lib/conversation";

type Message = { id: number; from: "bot" | "user"; reply: AssistantReply };

const MAX_LENGTH = 400;

function ChatIcon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" />
      <path d="M8.5 9.5h7M8.5 12.5h4" />
    </svg>
  );
}

function CloseIcon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

/**
 * "Quick answers": a small, honest site assistant. It answers from this site's
 * own content (src/lib/assistant.ts) and remembers the conversation while the
 * page is open (src/lib/conversation.ts). Nothing typed here leaves the
 * browser unless the visitor opens WhatsApp or email themselves: no API, no
 * storage, no tracking.
 */
export function Assistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ id: 0, from: "bot", reply: greeting }]);
  const [asked, setAsked] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);

  const memory = useRef<Memory>(emptyMemory);
  const nextId = useRef(1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  function ask(question: string) {
    const text = question.trim().slice(0, MAX_LENGTH);
    if (!text) return;

    setMessages((list) => [...list, { id: nextId.current++, from: "user", reply: { text } }]);
    setAsked((list) => (list.includes(text) ? list : [...list, text]));
    setDraft("");
    setTyping(true);

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const result = converse(text, memory.current);
      memory.current = result.memory;
      setMessages((list) => [...list, { id: nextId.current++, from: "bot", reply: result.reply }]);
      setTyping(false);
    }, 450);
  }

  function close(returnFocus = true) {
    setOpen(false);
    if (returnFocus) launcherRef.current?.focus();
  }

  // Open from any <AssistantTrigger>, optionally with a question.
  const onOpenRequest = useEffectEvent((question?: string) => {
    setOpen(true);
    if (question) ask(question);
  });

  useEffect(() => {
    function onOpen(event: Event) {
      onOpenRequest((event as CustomEvent<{ question?: string }>).detail?.question);
    }
    window.addEventListener(ASSISTANT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(ASSISTANT_OPEN_EVENT, onOpen);
  }, []);

  // On open, focus the input with a mouse or keyboard. On touch screens focus
  // the panel instead, so the on-screen keyboard doesn't cover the answers.
  useEffect(() => {
    if (!open) return;
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
    else panelRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Keep the newest message in view.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(draft);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
    }
  }

  // Follow-ups to the last answer first, then the general questions.
  const followUps = messages[messages.length - 1]?.reply.next ?? [];
  const remaining = [...new Set([...followUps, ...suggestions])].filter((item) => !asked.includes(item));

  return (
    <>
      <AnimatePresence>
        {open ? (
          <m.div
            key="panel"
            ref={panelRef}
            id="site-assistant"
            tabIndex={-1}
            role="dialog"
            aria-modal="false"
            aria-labelledby="assistant-title"
            data-band="base"
            onKeyDown={onKeyDown}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            // 11rem leaves room for the top bar and the round button. On short
            // screens the chat covers the whole screen, top bar included.
            className="band fixed inset-x-3 bottom-[5.25rem] z-40 flex outline-none max-h-[min(38rem,100dvh-11rem)] flex-col overflow-hidden rounded-xl border border-fg sm:inset-x-auto sm:right-6 sm:bottom-24 sm:w-[24rem] short:inset-2 short:z-[60] short:max-h-none short:w-auto"
          >
            <div data-band="alt" className="band flex items-start justify-between gap-4 px-5 py-4">
              <div>
                <h2 id="assistant-title" className="text-base font-semibold">
                  Quick answers
                </h2>
                <p className="muted mt-0.5 text-[0.8rem]">About services, prices and how projects work</p>
              </div>
              <button
                type="button"
                onClick={() => close()}
                aria-label="Close quick answers"
                className="-mr-1.5 -mt-0.5 grid size-9 shrink-0 place-items-center rounded-md transition-colors hover:bg-raised"
              >
                <CloseIcon className="size-5" />
              </button>
            </div>

            <div
              ref={logRef}
              role="log"
              aria-live="polite"
              aria-label="Conversation"
              className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-5"
            >
              {messages.map((message) =>
                message.from === "user" ? (
                  <p
                    key={message.id}
                    className="max-w-[85%] self-end rounded-lg rounded-br-sm bg-ember px-3.5 py-2.5 text-[0.925rem] leading-snug text-ink [overflow-wrap:anywhere]"
                  >
                    <span className="sr-only">You: </span>
                    {message.reply.text}
                  </p>
                ) : (
                  <div key={message.id} className="max-w-[92%] self-start">
                    <p className="rounded-lg rounded-bl-sm whitespace-pre-line bg-raised px-3.5 py-2.5 text-[0.925rem] leading-relaxed text-fg [overflow-wrap:anywhere]">
                      {message.reply.text}
                    </p>
                    {message.reply.links?.length ? (
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {message.reply.links.map((link) => (
                          <li key={link.href + link.label}>
                            {link.external ? (
                              <a
                                href={link.href}
                                target={link.href.startsWith("http") ? "_blank" : undefined}
                                rel="noopener noreferrer"
                                className="inline-flex h-8 items-center rounded-md border border-fg px-3 text-[0.8rem] font-bold text-fg transition-colors hover:border-ember hover:bg-ember hover:text-ink"
                              >
                                {link.label}
                              </a>
                            ) : (
                              <Link
                                href={link.href}
                                onClick={() => close(false)}
                                className="inline-flex h-8 items-center rounded-md border border-fg px-3 text-[0.8rem] font-bold text-fg transition-colors hover:border-ember hover:bg-ember hover:text-ink"
                              >
                                {link.label}
                              </Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ),
              )}
              {typing ? (
                <span aria-hidden="true" className="typing flex gap-1 self-start rounded-lg rounded-bl-sm bg-raised px-3.5 py-3.5">
                  <span className="size-1.5 rounded-full bg-muted" />
                  <span className="size-1.5 rounded-full bg-muted" />
                  <span className="size-1.5 rounded-full bg-muted" />
                </span>
              ) : null}
            </div>

            {remaining.length > 0 ? (
              <div className="border-t border-line px-4 pt-3">
                <p id="assistant-suggestions" className="sr-only">
                  Suggested questions
                </p>
                <ul aria-labelledby="assistant-suggestions" className="flex gap-2 overflow-x-auto pb-3">
                  {remaining.map((item) => (
                    <li key={item} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => ask(item)}
                        className="h-8 rounded-full border border-line px-3 text-[0.8rem] font-semibold transition-colors hover:border-fg"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-line p-3">
              <label htmlFor="assistant-input" className="sr-only">
                Ask a question
              </label>
              <input
                ref={inputRef}
                id="assistant-input"
                type="text"
                autoComplete="off"
                maxLength={MAX_LENGTH}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask anything, or describe your business…"
                className="h-11 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3.5 text-[0.95rem] text-fg placeholder:text-muted focus-visible:border-fg"
              />
              <button
                type="submit"
                disabled={draft.trim().length === 0}
                className="grid size-11 shrink-0 place-items-center rounded-lg bg-ember text-ink transition-colors hover:bg-fg hover:text-surface disabled:bg-raised disabled:text-muted"
              >
                <span className="sr-only">Send</span>
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2.5 8h10.5M9 4l4 4-4 4" />
                </svg>
              </button>
            </form>
            <p className="px-4 pb-3 text-[0.72rem] leading-snug text-muted">
              Answers come from this site. Nothing is sent unless you open WhatsApp or email.
            </p>
          </m.div>
        ) : null}
      </AnimatePresence>

      <button
        ref={launcherRef}
        type="button"
        data-requires-js
        aria-expanded={open}
        aria-controls="site-assistant"
        aria-label={open ? "Close quick answers" : "Questions? Open quick answers"}
        onClick={() => (open ? close(false) : setOpen(true))}
        className="fixed bottom-4 right-3 z-40 inline-flex h-13 items-center gap-2 rounded-full border-2 border-surface bg-fg px-4 text-[0.95rem] font-bold text-surface transition-colors hover:bg-ember hover:text-ink sm:bottom-6 sm:right-6 sm:pr-5"
      >
        {open ? <CloseIcon className="size-5" /> : <ChatIcon className="size-5" />}
        <span aria-hidden="true" className="hidden sm:inline">
          {open ? "Close" : "Questions?"}
        </span>
      </button>
    </>
  );
}
