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

type ButtonVariant = "primary" | "ghost" | "outline" | "danger";

// Every variant carries a 1px border (transparent where it isn't visible) so
// buttons of different variants side by side are exactly the same height —
// and match Input/Select, which are bordered too.
const BUTTON_BASE =
  "inline-flex items-center justify-center gap-1.5 rounded-xl border font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "border-transparent bg-brand-600 text-white hover:bg-brand-700 focus-visible:outline-brand-600",
  ghost: "border-transparent bg-ink-100 text-ink-800 hover:bg-ink-200 focus-visible:outline-ink-400",
  outline: "border-ink-200 bg-white text-ink-800 hover:border-brand-400 hover:text-brand-700 focus-visible:outline-brand-600",
  danger: "border-danger-500/40 bg-white text-danger-600 hover:bg-danger-500/5 focus-visible:outline-danger-500",
};
// md = form/primary actions, same 52px height as Input/Select.
// sm = actions inside cards, page headers, toolbars (42px).
const BUTTON_SIZES = {
  md: "px-5 py-3.5 text-base",
  sm: "px-4 py-2.5 text-sm",
} as const;
type ButtonSize = keyof typeof BUTTON_SIZES;

function buttonClass(variant: ButtonVariant, size: ButtonSize, className: string) {
  return `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ref,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize; ref?: Ref<HTMLButtonElement> }) {
  return <button ref={ref} className={buttonClass(variant, size, className)} {...props} />;
}

// A navigation link styled identically to Button — use this instead of
// nesting <Button> inside <Link>, which puts two focusable elements (an
// <a> and a <button>) on one visual control.
export function LinkButton({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: LinkProps & AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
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
