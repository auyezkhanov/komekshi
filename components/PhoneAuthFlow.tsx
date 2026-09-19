"use client";

import Link from "next/link";
import { startTransition, useActionState, useRef, useState } from "react";
import { IconArrowLeft, IconX } from "@tabler/icons-react";
import { authAction, type AuthState } from "@/lib/actions";
import {
  formatPhoneInputValue,
  maskPhoneForDisplay,
  normalizePhone,
  stripPastedCountryCode,
} from "@/lib/phone";
import { CODE_LENGTH } from "@/lib/constants";
import { COUNTRIES } from "@/lib/countries";
import { formatCountdown, useCountdown } from "@/lib/useCountdown";
import { OtpInput } from "./OtpInput";
import { AuthShell } from "./AuthShell";
import { Modal } from "./Modal";
import { Button, ErrorText, Input, Label, Select } from "./ui";

const initialState: AuthState = { screen: "phone", phone: "" };

export default function PhoneAuthFlow() {
  const [state, dispatch, pending] = useActionState(authAction, initialState);
  const [phoneDraft, setPhoneDraft] = useState("");
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  // Give the OTP boxes a fresh key on every new server response while the
  // code modal is open (new send, wrong attempt) — adjusted during render
  // rather than in an effect, per https://react.dev/learn/you-might-not-need-an-effect
  const [prevState, setPrevState] = useState(state);
  const [otpKey, setOtpKey] = useState(0);
  if (state !== prevState) {
    setPrevState(state);
    if (state.screen === "code") setOtpKey((k) => k + 1);
  }

  const resendSecondsLeft = useCountdown(state.resendAvailableAt);
  const codeSecondsLeft = useCountdown(state.codeExpiresAt);

  const phoneDigits = phoneDraft.replace(/\D/g, "");
  const canSubmitPhone = phoneDigits.length === 10;

  const isBlocked = state.errorKind === "too_many_attempts";
  const isExpired =
    state.errorKind === "expired" ||
    (state.screen === "code" && !!state.codeExpiresAt && codeSecondsLeft <= 0 && !isBlocked);
  const codeModalOpen = state.screen === "code";

  function dispatchIntent(intent: string, extra: Record<string, string> = {}) {
    const fd = new FormData();
    fd.set("intent", intent);
    fd.set("phone", state.phone);
    for (const [key, value] of Object.entries(extra)) fd.set(key, value);
    startTransition(() => dispatch(fd));
  }

  function handlePhoneSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmitPhone || pending) return;
    dispatchIntent("request", { phone: normalizePhone(phoneDraft) });
  }

  return (
    <AuthShell>
      <div inert={codeModalOpen || undefined}>
        <Link
          href="/"
          aria-label="Назад"
          className="-ml-2.5 flex h-10 w-10 items-center justify-center rounded-full text-ink-600 hover:bg-ink-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <IconArrowLeft size={20} stroke={2} />
        </Link>

        <div className="mt-4">
          <h1 className="font-display text-2xl font-bold text-ink-900">Введите номер телефона</h1>
          <p className="mt-2 text-sm text-ink-500">Мы отправим SMS с кодом подтверждения</p>

          <form onSubmit={handlePhoneSubmit} className="mt-8">
            <Label htmlFor="phone">Номер телефона</Label>
            <div className="flex gap-2">
              <Select aria-label="Код страны" defaultValue={COUNTRIES[0].code} className="shrink-0">
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.dialCode}
                  </option>
                ))}
              </Select>
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                placeholder="777 123 45 67"
                value={phoneDraft}
                onChange={(e) => setPhoneDraft(formatPhoneInputValue(e.target.value))}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData("text");
                  if (!pasted) return;
                  e.preventDefault();
                  setPhoneDraft(formatPhoneInputValue(stripPastedCountryCode(pasted)));
                }}
                autoFocus
                className="flex-1"
              />
            </div>
            <ErrorText id="phone-error">
              {(state.errorKind === "invalid_phone" ||
                state.errorKind === "rate_limited" ||
                state.errorKind === "send_failed") &&
                state.error}
            </ErrorText>

            <Button
              ref={submitButtonRef}
              type="submit"
              disabled={!canSubmitPhone || pending}
              className="mt-6 w-full"
            >
              {pending ? "Отправляем код..." : "Продолжить"}
            </Button>
          </form>
        </div>
      </div>

      <Modal
        open={codeModalOpen}
        onClose={() => dispatchIntent("back")}
        titleId="otp-modal-title"
        returnFocusRef={submitButtonRef}
      >
        <div className="flex items-start justify-between">
          <h1 id="otp-modal-title" className="font-display text-xl font-bold text-ink-900">
            Введите код
          </h1>
          <button
            type="button"
            onClick={() => dispatchIntent("back")}
            aria-label="Закрыть"
            className="-mr-2 -mt-1.5 flex h-10 w-10 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            <IconX size={20} stroke={2} />
          </button>
        </div>
        <p className="mt-2 text-sm text-ink-500">
          Мы отправили код на номер{" "}
          <span className="whitespace-nowrap font-semibold text-ink-800">
            {maskPhoneForDisplay(state.phone)}
          </span>
        </p>

        {state.devCode && !isBlocked && !isExpired && (
          <div className="mt-4 rounded-lg border border-warn-500/30 bg-warn-500/10 px-3 py-2 text-sm text-ink-800">
            Демо-режим (SMS ещё не подключён): ваш код —{" "}
            <span className="font-mono font-semibold">{state.devCode}</span>
          </div>
        )}

        <div className="mt-6">
          {isBlocked ? (
            <StatePanel
              text="Слишком много неверных попыток. Получите новый код"
              onAction={() => dispatchIntent("resend")}
              actionLabel="Получить новый код"
            />
          ) : isExpired ? (
            <StatePanel
              text="Срок действия кода истёк"
              onAction={() => dispatchIntent("resend")}
              actionLabel="Получить новый код"
            />
          ) : (
            <>
              <OtpInput
                key={otpKey}
                length={CODE_LENGTH}
                name="code"
                disabled={pending}
                hasError={state.errorKind === "invalid_code"}
                onComplete={(code) => dispatchIntent("verify", { code })}
              />
              <ErrorText id="code-error">
                {(state.errorKind === "invalid_code" ||
                  state.errorKind === "rate_limited" ||
                  state.errorKind === "send_failed") &&
                  state.error}
              </ErrorText>

              <div className="mt-6 text-center text-sm">
                {resendSecondsLeft > 0 ? (
                  <span className="text-ink-400">
                    Отправить код повторно через{" "}
                    <span className="font-mono tabular-nums">{formatCountdown(resendSecondsLeft)}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => dispatchIntent("resend")}
                    disabled={pending}
                    className="rounded font-semibold text-brand-700 hover:text-brand-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:opacity-50"
                  >
                    Отправить код повторно
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => dispatchIntent("back")}
          className="mt-6 w-full rounded text-center text-sm font-medium text-ink-500 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Изменить номер
        </button>
      </Modal>
    </AuthShell>
  );
}

function StatePanel({
  text,
  actionLabel,
  onAction,
}: {
  text: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-ink-50 p-5 text-center">
      <p className="text-sm font-medium text-ink-700">{text}</p>
      <Button type="button" onClick={onAction} className="mt-4 w-full">
        {actionLabel}
      </Button>
    </div>
  );
}
