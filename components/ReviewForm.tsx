"use client";

import { useActionState } from "react";
import { submitReviewAction, type ReviewFormState } from "@/lib/actions";
import { StarRating } from "./StarRating";
import { Button, ErrorText, Textarea } from "./ui";

const initialState: ReviewFormState = {};

export default function ReviewForm({ bookingId, path }: { bookingId: string; path: string }) {
  const [state, dispatch, pending] = useActionState(submitReviewAction, initialState);

  return (
    <form action={dispatch} className="mt-4 border-t border-ink-100 pt-4">
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="path" value={path} />
      <p className="text-sm font-medium text-ink-700">Оцените мастера</p>
      <div className="mt-2">
        <StarRating name="rating" />
      </div>
      <Textarea name="comment" rows={2} placeholder="Как всё прошло?" required className="mt-3" />
      <ErrorText>{state.error}</ErrorText>
      <Button type="submit" disabled={pending} className="mt-3 px-4 py-2 text-sm">
        {pending ? "Отправляем..." : "Оставить отзыв"}
      </Button>
    </form>
  );
}
