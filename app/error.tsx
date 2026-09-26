"use client";

import { useEffect } from "react";
import { IconAlertTriangle } from "@tabler/icons-react";
import { Button, LinkButton } from "@/components/ui";

// Last-resort boundary for unexpected failures (e.g. the database briefly
// unreachable) — a readable page with a retry instead of a blank screen.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-5" style={{ minHeight: "100svh" }}>
      <div className="max-w-sm text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger-500/10 text-danger-600">
          <IconAlertTriangle size={28} stroke={1.75} />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-ink-900">Что-то пошло не так</h1>
        <p className="mt-2 text-sm text-ink-500">
          Мы уже знаем о проблеме. Попробуйте ещё раз — обычно это помогает.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={reset} className="px-5 py-2.5 text-sm">
            Попробовать снова
          </Button>
          <LinkButton href="/home" variant="ghost" className="px-5 py-2.5 text-sm">
            На главную
          </LinkButton>
        </div>
      </div>
    </main>
  );
}
