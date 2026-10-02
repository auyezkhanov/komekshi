import { Skeleton } from "./ui";

// Route-level loading states: shown instantly on navigation while the server
// component fetches, so a slow mobile connection never looks like a frozen tap.
// Mirrors components/Page.tsx (AppPage) spacing; the real AppHeader needs the
// session, so a same-height placeholder stands in to avoid a layout jump.

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }} aria-busy="true" aria-label="Загрузка">
      <div className="h-[61px] border-b border-ink-100" />
      <main className="mx-auto w-full max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-12">{children}</main>
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <Shell>
      <Skeleton className="mb-5 h-4 w-28" />
      <div className="flex items-center gap-4">
        <Skeleton className="h-14 w-14 rounded-2xl!" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <Skeleton className="mt-6 h-12 w-80" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="rounded-2xl border border-ink-100 bg-white p-5">
            <div className="flex gap-3.5">
              <Skeleton className="h-14 w-14 rounded-full!" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
            <Skeleton className="mt-4 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function ProfileSkeleton() {
  return (
    <Shell>
      <Skeleton className="mb-5 h-4 w-28" />
      <div className="grid gap-x-6 gap-y-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-2xl border border-ink-100 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-5">
            <Skeleton className="h-28 w-28 rounded-full!" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
            </div>
          </div>
          <Skeleton className="mt-8 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </Shell>
  );
}

export function ListSkeleton() {
  return (
    <Shell>
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-3 h-9 w-64" />
      <div className="mt-8 flex flex-col gap-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
    </Shell>
  );
}
