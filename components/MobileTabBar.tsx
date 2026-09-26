"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBriefcase, IconClipboardList, IconHome } from "@tabler/icons-react";

// Phone-only navigation: on small screens the header has no room for the
// cabinet links, so they'd otherwise be unreachable without going via /home.
export default function MobileTabBar({ isMaster }: { isMaster: boolean }) {
  const pathname = usePathname();
  const tabs = [
    { href: "/home", label: "Главная", icon: IconHome, match: (p: string) => p === "/home" || p.startsWith("/masters") },
    { href: "/bookings", label: "Мои заявки", icon: IconClipboardList, match: (p: string) => p.startsWith("/bookings") },
    {
      href: isMaster ? "/master/dashboard" : "/master/onboarding",
      label: isMaster ? "Кабинет" : "Стать мастером",
      icon: IconBriefcase,
      match: (p: string) => p.startsWith("/master/"),
    },
  ];

  return (
    <nav
      data-mobile-tabbar
      aria-label="Основная навигация"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-100 bg-white/95 backdrop-blur sm:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-3">
        {tabs.map((t) => {
          const active = t.match(pathname);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 ${
                  active ? "text-brand-700" : "text-ink-500"
                }`}
              >
                <t.icon size={22} stroke={active ? 2 : 1.75} />
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
