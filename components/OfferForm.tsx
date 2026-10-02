"use client";

import { startTransition, useActionState } from "react";
import { respondToTaskAction, type TaskFormState } from "@/lib/actions";
import { OFFER_PITCH_MAX } from "@/lib/constants";
import { Button, ErrorText, Input, Label, Textarea } from "./ui";

const initialState: TaskFormState = {};

export default function OfferForm({ taskId }: { taskId: string }) {
  const [state, dispatch, pending] = useActionState(respondToTaskAction, initialState);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  }

  return (
    <form onSubmit={handleSubmit}>
      <input type="hidden" name="taskId" value={taskId} />
      <Label htmlFor="price">Ваша цена, ₸</Label>
      <Input id="price" name="price" inputMode="numeric" required placeholder="Например, 12000" />

      <Label htmlFor="pitch" className="mt-5">
        Сообщение клиенту
      </Label>
      <Textarea
        id="pitch"
        name="pitch"
        rows={4}
        maxLength={OFFER_PITCH_MAX}
        required
        placeholder="Как сделаете, когда сможете приехать, что входит в цену"
      />

      <ErrorText>{state.error}</ErrorText>
      <Button type="submit" disabled={pending} className="mt-5 w-full">
        {pending ? "Отправляем..." : "Откликнуться"}
      </Button>
      <p className="mt-3 text-xs text-ink-500">
        Номер клиента откроется, если он выберет вас. До этого можно переписываться в чате.
      </p>
    </form>
  );
}
