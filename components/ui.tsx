import Link, { type LinkProps } from "next/link";
import {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type ButtonVariant = "primary" | "ghost" | "danger";

const BUTTON_BASE =
  "inline-flex items-center justify-center rounded-xl px-4 py-3.5 text-base font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 focus-visible:outline-brand-600",
  ghost: "bg-ink-100 text-ink-800 hover:bg-ink-200 focus-visible:outline-ink-400",
  danger: "bg-white text-danger-600 border border-danger-500/40 hover:bg-danger-500/5 focus-visible:outline-danger-500",
};

export function Button({
  variant = "primary",
  className = "",
  ref,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; ref?: Ref<HTMLButtonElement> }) {
  return <button ref={ref} className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`} {...props} />;
}

// A navigation link styled identically to Button — use this instead of
// nesting <Button> inside <Link>, which puts two focusable elements (an
// <a> and a <button>) on one visual control.
export function LinkButton({
  variant = "primary",
  className = "",
  ...props
}: LinkProps & AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: ButtonVariant }) {
  return <Link className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`} {...props} />;
}

export function Label(props: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label {...props} className={`block text-sm font-medium text-ink-700 mb-1.5 ${props.className ?? ""}`} />;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-ink-200 bg-white px-4 py-3.5 text-base text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:outline focus:outline-2 focus:outline-brand-500/30 ${props.className ?? ""}`}
    />
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-ink-200 bg-white px-4 py-3.5 text-base text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:outline focus:outline-2 focus:outline-brand-500/30 ${props.className ?? ""}`}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`rounded-xl border border-ink-200 bg-ink-50 px-3.5 py-3.5 text-base font-medium text-ink-700 focus:border-brand-500 focus:outline focus:outline-2 focus:outline-brand-500/30 ${props.className ?? ""}`}
    />
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-ink-100 bg-white shadow-sm ${className}`}>{children}</div>;
}

export function Badge({ children, tone = "brand" }: { children: ReactNode; tone?: "brand" | "warn" | "ink" | "danger" }) {
  const tones = {
    brand: "bg-brand-50 text-brand-700",
    warn: "bg-warn-500/15 text-warn-700",
    ink: "bg-ink-100 text-ink-600",
    danger: "bg-danger-500/10 text-danger-600",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function ErrorText({ children, id }: { children?: ReactNode; id?: string }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-sm font-medium text-danger-600">
      {children}
    </p>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-xl bg-ink-100 ${className}`} />;
}

// Page-level section heading with an optional counter, used across cabinets.
export function SectionTitle({ children, count }: { children: ReactNode; count?: number }) {
  return (
    <h2 className="flex items-baseline gap-2 font-display text-xl font-bold text-ink-900">
      {children}
      {count !== undefined && count > 0 && <span className="text-base font-semibold text-brand-600">{count}</span>}
    </h2>
  );
}
