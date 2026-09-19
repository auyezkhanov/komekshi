"use client";

import { useActionState } from "react";
import { saveMasterProfileAction, type MasterOnboardingState } from "@/lib/actions";
import { CATEGORIES } from "@/lib/categories";
import { CITIES } from "@/lib/cities";
import { Button, ErrorText, Input, Label, Select, Textarea } from "./ui";

const initialState: MasterOnboardingState = {};

export default function MasterOnboardingForm({ defaultCity }: { defaultCity?: string }) {
  const [state, dispatch, pending] = useActionState(saveMasterProfileAction, initialState);

  return (
    <form action={dispatch} className="mt-8 max-w-xl">
      <div>
        <Label htmlFor="name">Ваше имя</Label>
        <Input id="name" name="name" placeholder="Например, Асхат" required />
      </div>

      <div className="mt-5">
        <Label htmlFor="categoryId">Категория услуги</Label>
        <Select id="categoryId" name="categoryId" defaultValue="" required className="w-full">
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
        <Select id="city" name="city" defaultValue={defaultCity ?? ""} required className="w-full">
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
          <Input id="priceFrom" name="priceFrom" type="number" inputMode="numeric" min={0} placeholder="8000" required />
        </div>
        <div className="flex-1">
          <Label htmlFor="priceTo">Цена до, ₸</Label>
          <Input id="priceTo" name="priceTo" type="number" inputMode="numeric" min={0} placeholder="15000" required />
        </div>
      </div>

      <div className="mt-5">
        <Label htmlFor="bio">О себе и своих услугах</Label>
        <Textarea
          id="bio"
          name="bio"
          rows={4}
          placeholder="Опыт работы, что входит в услугу, что берёте с собой..."
          required
        />
      </div>

      <ErrorText id="master-onboarding-error">{state.error}</ErrorText>

      <Button type="submit" disabled={pending} className="mt-6 w-full">
        {pending ? "Сохраняем..." : "Начать принимать заказы"}
      </Button>
    </form>
  );
}
