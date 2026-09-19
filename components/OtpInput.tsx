"use client";

import { useRef, useState } from "react";

// Mount a fresh <OtpInput key={...}> from the parent whenever the code
// should be cleared (new send, wrong attempt) — a real remount is simpler
// and more correct here than an effect reaching back in to reset state.
export function OtpInput({
  length,
  onComplete,
  disabled,
  hasError,
  name,
}: {
  length: number;
  onComplete: (code: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  name: string;
}) {
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  function setDigit(index: number, value: string) {
    const next = [...digits];
    next[index] = value;
    setDigits(next);
    const joined = next.join("");
    if (joined.length === length && next.every((d) => d !== "")) {
      onComplete(joined);
    }
  }

  function handleChange(index: number, raw: string) {
    const value = raw.replace(/\D/g, "");
    if (!value) {
      setDigit(index, "");
      return;
    }
    const lastChar = value[value.length - 1];
    setDigit(index, lastChar);
    if (index < length - 1) inputRefs.current[index + 1]?.focus();
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(length).fill("");
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setDigits(next);
    const focusIndex = Math.min(pasted.length, length - 1);
    inputRefs.current[focusIndex]?.focus();
    if (pasted.length === length) onComplete(pasted);
  }

  return (
    <div className="flex justify-center gap-3" onPaste={handlePaste}>
      <input type="hidden" name={name} value={digits.join("")} readOnly />
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputRefs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digit}
          disabled={disabled}
          aria-label={`Цифра ${i + 1} из ${length}`}
          aria-invalid={hasError || undefined}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          autoFocus={i === 0}
          className={`h-14 w-12 rounded-xl border bg-white text-center text-2xl font-semibold text-ink-900 focus:outline focus:outline-2 focus:outline-offset-2 ${
            hasError
              ? "border-danger-500 focus:outline-danger-500/40"
              : "border-ink-200 focus:border-brand-500 focus:outline-brand-500/30"
          } disabled:opacity-50`}
        />
      ))}
    </div>
  );
}
