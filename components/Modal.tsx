"use client";

import { ReactNode, RefObject, useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  open,
  onClose,
  titleId,
  children,
  returnFocusRef,
  size = "sm",
}: {
  open: boolean;
  onClose: () => void;
  titleId: string;
  children: ReactNode;
  // Element to return focus to on close. Can't be auto-detected via
  // document.activeElement — clicking a <button type="submit"> blurs it to
  // <body> as part of native form-submit handling, before any JS (including
  // preventDefault() in onSubmit) runs, so the caller has to say explicitly.
  returnFocusRef?: RefObject<HTMLElement | null>;
  size?: "sm" | "lg";
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const elementToRestore = returnFocusRef?.current ?? null;

    function getFocusable(): HTMLElement[] {
      if (!rootRef.current) return [];
      return Array.from(rootRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      // Without this, Tab past the last item leaves the document entirely
      // (browser chrome) instead of cycling back — `inert` on the background
      // stops focus reaching other page content, but doesn't loop Tab for you.
      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      elementToRestore?.focus?.();
    };
  }, [open, onClose, returnFocusRef]);

  if (!open) return null;

  return (
    <div ref={rootRef} className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm motion-safe:animate-[modal-fade_.15s_ease-out]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative w-full ${size === "lg" ? "max-w-3xl" : "max-w-sm"} rounded-2xl bg-white p-6 shadow-xl motion-safe:animate-[modal-pop_.15s_ease-out]`}
      >
        {children}
      </div>
    </div>
  );
}
