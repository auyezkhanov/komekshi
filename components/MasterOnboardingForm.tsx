"use client";

import { startTransition, useActionState } from "react";
import { saveMasterProfileAction, type MasterOnboardingState } from "@/lib/actions";
import { CATEGORIES } from "@/lib/categories";
import { CITIES } from "@/lib/cities";
import { BIO_MAX, MAX_PRICE, NAME_MAX } from "@/lib/constants";
import { Button, ErrorText, Input, Label, Select, Textarea } from "./ui";

const initialState: MasterOnboardingState = {};

export interface MasterFormValues {
  name: string;
  categoryId: string;
  city: string;
  priceFrom: number;
  priceTo: number;
  bio: string;
}

// Shared by first-time onboarding and later "edit profile" — the save action
// upserts, so the only difference is prefilled values and the button label.
export default function MasterOnboardingForm({
  defaultCity,
  initial,
  submitLabel = "Начать принимать заказы",
}: {
  defaultCity?: string;
  initial?: MasterFormValues;
  submitLabel?: string;
}) {
  const [state, dispatch, pending] = useActionState(saveMasterProfileAction, initialState);

  // Submitting via onSubmit instead of <form action>: React 19 resets a form
  // after an action-prop submission, which would wipe everything the master
  // typed whenever the server comes back with a validation error.
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 max-w-xl">
      <div>
        <Label htmlFor="name">Ваше имя</Label>
        <Input
          id="name"
          name="name"
          placeholder="Например, Асхат"
          defaultValue={initial?.name}
          maxLength={NAME_MAX}
          required
        />
      </div>

      <div className="mt-5">
        <Label htmlFor="categoryId">Категория услуги</Label>
        <Select id="categoryId" name="categoryId" defaultValue={initial?.categoryId ?? ""} required className="w-full">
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
        <Label htmlFor="city">Город</Label>
        <Select id="city" name="city" defaultValue={initial?.city ?? defaultCity ?? ""} required className="w-full">
          <option value="" disabled>
            Выберите город
          </option>
          {CITIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-5 flex gap-3">
        <div className="flex-1">
          <Label htmlFor="priceFrom">Цена от, ₸</Label>
          <Input
            id="priceFrom"
            name="priceFrom"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_PRICE}
            step={1}
            placeholder="8000"
            defaultValue={initial?.priceFrom}
            required
          />
        </div>
        <div className="flex-1">
          <Label htmlFor="priceTo">Цена до, ₸</Label>
          <Input
            id="priceTo"
            name="priceTo"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_PRICE}
            step={1}
            placeholder="15000"
            defaultValue={initial?.priceTo}
            required
          />
        </div>
      </div>

      <div className="mt-5">
        <Label htmlFor="bio">О себе и своих услугах</Label>
        <Textarea
          id="bio"
          name="bio"
          rows={5}
          maxLength={BIO_MAX}
          placeholder="Опыт работы, что входит в услугу, что берёте с собой..."
          defaultValue={initial?.bio}
          required
        />
      </div>

      <ErrorText id="master-onboarding-error">{state.error}</ErrorText>

      <Button type="submit" disabled={pending} className="mt-6 w-full">
        {pending ? "Сохраняем..." : submitLabel}
      </Button>
    </form>
  );
}
