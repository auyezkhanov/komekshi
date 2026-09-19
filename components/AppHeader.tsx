import { cookies } from "next/headers";
import Link from "next/link";
import { IconMapPin } from "@tabler/icons-react";
import { getCurrentUser } from "@/lib/session";
import { getCityById } from "@/lib/cities";
import { CITY_COOKIE } from "@/lib/cookies";
import { exitGuestAction, logoutAction } from "@/lib/actions";
import { formatPhoneForDisplay } from "@/lib/phone";
import { Badge, LinkButton } from "./ui";

export default async function AppHeader() {
  const user = await getCurrentUser();
  const store = await cookies();
  const cityId = user?.city ?? store.get(CITY_COOKIE)?.value ?? null;
  const city = cityId ? getCityById(cityId) : undefined;

  return (
    <header className="sticky top-0 z-20 border-b border-ink-100 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link href="/home" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
            K
          </span>
          <span className="font-display text-lg font-bold text-ink-900">
            Komekshi<span className="text-brand-600">.</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {city && (
            <Badge tone="ink">
              <IconMapPin size={14} stroke={2} />
              {city.name}
            </Badge>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <Link href="/bookings" className="hidden text-sm font-medium text-ink-500 hover:text-brand-700 sm:inline">
                Мои заявки
              </Link>
              <span className="hidden text-sm text-ink-500 sm:inline">{formatPhoneForDisplay(user.phone)}</span>
              <form action={logoutAction}>
                <button className="text-sm font-medium text-ink-500 hover:text-danger-500">Выйти</button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <form action={exitGuestAction}>
                <button className="hidden text-sm font-medium text-ink-500 hover:text-brand-700 sm:inline">
                  Выйти из гостя
                </button>
              </form>
              <LinkButton href="/auth" className="px-4 py-2 text-sm">
                Войти
              </LinkButton>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
