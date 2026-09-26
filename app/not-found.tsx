import { IconMapQuestion } from "@tabler/icons-react";
import { LinkButton } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-5" style={{ minHeight: "100svh" }}>
      <div className="max-w-sm text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700">
          <IconMapQuestion size={28} stroke={1.75} />
        </span>
        <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-brand-600">Ошибка 404</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-ink-900">Такой страницы нет</h1>
        <p className="mt-2 text-sm text-ink-500">
          Возможно, мастер удалил анкету или ссылка устарела. Найдите нужную услугу на главной.
        </p>
        <LinkButton href="/home" className="mt-6 px-5 py-2.5 text-sm">
          На главную
        </LinkButton>
      </div>
    </main>
  );
}
