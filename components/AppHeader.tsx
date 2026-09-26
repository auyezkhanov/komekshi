import Link from "next/link";
import { IconMapPin } from "@tabler/icons-react";
import { getCurrentUser, getViewerCity } from "@/lib/session";
import { getMasterProfile } from "@/lib/masters";
import { getCityById } from "@/lib/cities";
import { exitGuestAction, logoutAction } from "@/lib/actions";
import { formatPhoneForDisplay } from "@/lib/phone";
import { LinkButton } from "./ui";
import MobileTabBar from "./MobileTabBar";

const NAV_LINK =
  "hidden rounded-lg px-2 py-1 text-sm font-medium text-ink-600 hover:bg-ink-100 hover:text-brand-700 sm:inline";

export default async function AppHeader() {
  const user = await getCurrentUser();
  const cityId = await getViewerCity();
  const city = cityId ? getCityById(cityId) : undefined;
  const isMaster = user ? (await getMasterProfile(user.id)) !== null : false;

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-ink-100 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <Link href="/home" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
              K
            </span>
            <span className="font-display text-lg font-bold text-ink-900">
              Komekshi<span className="text-brand-600">.</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {city && (
              <Link
                href="/onboarding/city?change=1"
                title="Сменить город"
                className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-600 hover:bg-ink-200"
              >
                <IconMapPin size={14} stroke={2} />
                {city.name}
              </Link>
            )}

            {user ? (
              <>
                <Link href="/bookings" className={NAV_LINK}>
                  Мои заявки
                </Link>
                {isMaster && (
                  <Link href="/master/dashboard" className={NAV_LINK}>
                    Кабинет мастера
                  </Link>
                )}
                <span className="hidden text-sm text-ink-500 lg:inline">{formatPhoneForDisplay(user.phone)}</span>
                <form action={logoutAction}>
                  <button className="rounded-lg px-2 py-1 text-sm font-medium text-ink-500 hover:text-danger-600">Выйти</button>
                </form>
              </>
            ) : (
              <>
                <form action={exitGuestAction}>
                  <button className="hidden text-sm font-medium text-ink-500 hover:text-brand-700 sm:inline">
                    Выйти из гостя
                  </button>
                </form>
                <LinkButton href="/auth" className="px-4 py-2 text-sm">
                  Войти
                </LinkButton>
              </>
            )}
          </div>
        </div>
      </header>
      {user && <MobileTabBar isMaster={isMaster} />}
    </>
  );
}
