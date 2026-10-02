import Link from "next/link";
import type { ReactNode } from "react";
import { IconArrowLeft } from "@tabler/icons-react";
import AppHeader from "./AppHeader";

// One frame for every in-app page, so width, side gutters and vertical rhythm
// are defined once. Every page shares the header's 6xl column — narrower
// content (a form, a list) is constrained *inside* it and stays left-aligned,
// so its left edge always lines up with the logo instead of floating centred.
//
// Spacing scale used across pages:
//   page top          32px / 48px (sm)
//   header → content  32px
//   section → section 48px / 64px (sm)
//   section title → section content 20px
//   card padding      20px (list/grid cards) · 24px / 32px (sm) (feature cards)
//   grid gap          16px · chip/badge gap 8px · stacked list gap 12px

export function AppPage({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }}>
      <AppHeader />
      <main className="mx-auto w-full max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-12">{children}</main>
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700"
    >
      <IconArrowLeft size={16} stroke={2} />
      {children}
    </Link>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  leading,
  actions,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  // Icon tile or avatar shown left of the title block.
  leading?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        {leading}
        <div className="min-w-0">
          {eyebrow && <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">{eyebrow}</p>}
          <h1 className={`font-display text-3xl font-bold text-ink-900 sm:text-4xl ${eyebrow ? "mt-1" : ""}`}>
            {title}
          </h1>
          {description && <div className="mt-2 max-w-2xl text-base text-ink-500">{description}</div>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Section({
  title,
  count,
  description,
  first = false,
  children,
  className = "",
}: {
  title?: ReactNode;
  count?: number;
  description?: ReactNode;
  // The first block under the page header sits closer (32px) than the gap
  // between two sections (48/64px).
  first?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`${first ? "mt-8" : "mt-12 sm:mt-16"} ${className}`}>
      {title && (
        <SectionHeading count={count} description={description}>
          {title}
        </SectionHeading>
      )}
      {children}
    </section>
  );
}

// The heading part of a Section, for blocks laid out by a parent grid/stack
// (e.g. the profile page columns) rather than by Section's own margins.
export function SectionHeading({
  children,
  count,
  description,
}: {
  children: ReactNode;
  count?: number;
  description?: ReactNode;
}) {
  return (
    <div className="mb-5">
      <h2 className="flex items-baseline gap-2 font-display text-xl font-bold text-ink-900 sm:text-2xl">
        {children}
        {count !== undefined && count > 0 && (
          <span className="text-base font-semibold text-brand-600 sm:text-lg">{count}</span>
        )}
      </h2>
      {description && <p className="mt-1 text-sm text-ink-500">{description}</p>}
    </div>
  );
}

// Dashed placeholder for "nothing here yet" states.
export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700">{icon}</span>
      <p className="mt-4 font-semibold text-ink-900">{title}</p>
      {children && <div className="mt-1 max-w-sm text-sm text-ink-500">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
