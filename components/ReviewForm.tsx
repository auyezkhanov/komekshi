"use client";

import { startTransition, useActionState } from "react";
import { submitReviewAction, type ReviewFormState } from "@/lib/actions";
import { COMMENT_MAX } from "@/lib/constants";
import { StarRating } from "./StarRating";
import { Button, ErrorText, Textarea } from "./ui";

const initialState: ReviewFormState = {};

export default function ReviewForm({ bookingId, path }: { bookingId: string; path: string }) {
  const [state, dispatch, pending] = useActionState(submitReviewAction, initialState);

  // onSubmit rather than <form action>: React 19 resets action-prop forms,
  // which would clear the stars and comment on a validation error.
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 rounded-xl bg-brand-50/60 p-4">
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="path" value={path} />
      <p className="text-sm font-semibold text-ink-900">Как прошла работа? Оцените мастера</p>
      <p className="mt-0.5 text-xs text-ink-500">Отзыв увидят другие клиенты — это главная репутация мастера.</p>
      <div className="mt-3">
        <StarRating name="rating" />
      </div>
      <Textarea
        name="comment"
        rows={2}
        maxLength={COMMENT_MAX}
        placeholder="Что понравилось, что можно улучшить?"
        required
        className="mt-3"
      />
      <ErrorText>{state.error}</ErrorText>
      <Button type="submit" disabled={pending} className="mt-3 px-4 py-2 text-sm">
        {pending ? "Отправляем..." : "Оставить отзыв"}
      </Button>
    </form>
  );
}
