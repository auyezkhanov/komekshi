"use client";

import { startTransition, useActionState } from "react";
import { createTaskAction, type TaskFormState } from "@/lib/actions";
import { CATEGORIES } from "@/lib/categories";
import { BOOKING_NOTE_MAX } from "@/lib/constants";
import { Button, ErrorText, Input, Label, Select, Textarea } from "./ui";

const initialState: TaskFormState = {};

export default function TaskForm({ defaultCategory }: { defaultCategory?: string }) {
  const [state, dispatch, pending] = useActionState(createTaskAction, initialState);

  // onSubmit rather than <form action> so a validation error keeps the text.
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 max-w-xl">
      <div>
        <Label htmlFor="categoryId">Какая услуга нужна</Label>
        <Select id="categoryId" name="categoryId" defaultValue={defaultCategory ?? ""} required className="w-full">
          <option value="" disabled>
            Выберите категорию
          </option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-5">
        <Label htmlFor="description">Опишите задачу</Label>
        <Textarea
          id="description"
          name="description"
          rows={4}
          maxLength={BOOKING_NOTE_MAX}
          required
          placeholder="Например: заменить смеситель на кухне, свой смеситель есть. Удобно в субботу после обеда, район Бостандыкский."
        />
        <p className="mt-1.5 text-xs text-ink-500">Что сделать, когда удобно, район — чем точнее, тем точнее цена.</p>
      </div>

      <div className="mt-5">
        <Label htmlFor="budget">Бюджет, ₸</Label>
        <Input id="budget" name="budget" inputMode="numeric" placeholder="Необязательно" className="sm:max-w-xs" />
        <p className="mt-1.5 text-xs text-ink-500">Если не знаете — оставьте пустым, мастера сами предложат цену.</p>
      </div>

      <ErrorText>{state.error}</ErrorText>
      <Button type="submit" disabled={pending} className="mt-8 w-full sm:w-auto">
        {pending ? "Публикуем..." : "Опубликовать заявку"}
      </Button>
      <p className="mt-3 text-xs text-ink-500">
        Ваш номер телефона мастера не увидят — только тот, кого вы выберете.
      </p>
    </form>
  );
}
