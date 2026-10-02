"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { IconSend } from "@tabler/icons-react";
import { sendMessageAction, type ChatFormState } from "@/lib/actions";
import { MESSAGE_MAX } from "@/lib/constants";
import { Button, ErrorText } from "./ui";

export interface ChatMessage {
  id: string;
  mine: boolean;
  body: string;
  time: string;
}

const initialState: ChatFormState = {};
// No websockets on serverless — poll for the other side's messages while
// the tab is visible. Cheap: one small server render every few seconds.
const POLL_MS = 4000;

export default function ChatThread({
  bookingId,
  messages,
  canSend,
}: {
  bookingId: string;
  messages: ChatMessage[];
  canSend: boolean;
}) {
  const router = useRouter();
  const [state, dispatch, pending] = useActionState(sendMessageAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canSend) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, POLL_MS);
    return () => clearInterval(id);
  }, [router, canSend]);

  // Keep the newest message in view as the thread grows.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  useEffect(() => {
    if (state.sentAt) formRef.current?.reset();
  }, [state.sentAt]);

  function submit(form: HTMLFormElement) {
    const fd = new FormData(form);
    if (!String(fd.get("body") ?? "").trim()) return;
    startTransition(() => dispatch(fd));
  }

  return (
    <div className="flex flex-col">
      <ol aria-label="Сообщения" className="flex flex-col gap-2">
        {messages.length === 0 && (
          <li className="py-8 text-center text-sm text-ink-500">Сообщений пока нет — напишите первым.</li>
        )}
        {messages.map((m) => (
          <li key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm sm:max-w-[70%] ${
                m.mine ? "rounded-br-md bg-brand-600 text-white" : "rounded-bl-md border border-ink-100 bg-white text-ink-800"
              }`}
            >
              <p className="whitespace-pre-line break-words">{m.body}</p>
              <p className={`mt-1 text-right text-[11px] ${m.mine ? "text-white/70" : "text-ink-400"}`}>{m.time}</p>
            </div>
          </li>
        ))}
      </ol>
      <div ref={endRef} />

      {canSend ? (
        <form
          ref={formRef}
          onSubmit={(e) => {
            e.preventDefault();
            submit(e.currentTarget);
          }}
          className="sticky bottom-20 mt-6 rounded-2xl border border-ink-100 bg-white p-2 shadow-sm sm:bottom-4"
        >
          <input type="hidden" name="bookingId" value={bookingId} />
          <div className="flex items-end gap-2">
            <label htmlFor="chat-body" className="sr-only">
              Сообщение
            </label>
            <textarea
              id="chat-body"
              name="body"
              rows={1}
              maxLength={MESSAGE_MAX}
              placeholder="Напишите сообщение"
              onKeyDown={(e) => {
                // Enter sends, Shift+Enter breaks the line — the usual messenger habit.
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit(e.currentTarget.form!);
                }
              }}
              className="max-h-40 min-h-[42px] flex-1 resize-none rounded-xl px-3 py-2.5 text-base text-ink-900 placeholder:text-ink-400 focus:outline-none field-sizing-content"
            />
            <Button type="submit" size="sm" disabled={pending} aria-label="Отправить">
              <IconSend size={18} stroke={2} />
            </Button>
          </div>
          <ErrorText>{state.error}</ErrorText>
        </form>
      ) : (
        <p className="mt-6 rounded-2xl bg-ink-50 p-4 text-center text-sm text-ink-500">
          Заявка закрыта — переписка доступна только для чтения.
        </p>
      )}
    </div>
  );
}
