import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { continueAsGuestAction } from "@/lib/actions";
import { CITY_COOKIE, GUEST_COOKIE } from "@/lib/cookies";
import { AuthShell } from "@/components/AuthShell";
import { Button, LinkButton } from "@/components/ui";

export default async function WelcomePage() {
  const user = await getCurrentUser();
  const store = await cookies();

  if (user) {
    redirect(user.city ? "/home" : "/onboarding/city");
  }
  if (store.get(GUEST_COOKIE)?.value === "1") {
    redirect(store.get(CITY_COOKIE)?.value ? "/home" : "/onboarding/city");
  }

  return (
    <AuthShell>
      <div className="flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-bold text-white lg:hidden">
          K
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold text-ink-900 lg:mt-0">Komekshi</h1>
        <p className="mt-3 max-w-xs text-base text-ink-500 lg:hidden">
          Находите проверенных мастеров рядом с вами — клининг, ремонт, красота и другие услуги.
        </p>
        <p className="mt-3 hidden text-base text-ink-500 lg:block">
          Войдите в аккаунт или продолжите как гость
        </p>
      </div>

      <div className="mt-10 space-y-3">
        <LinkButton href="/auth" className="w-full">
          Войти в аккаунт
        </LinkButton>
        <form action={continueAsGuestAction}>
          <Button type="submit" variant="ghost" className="w-full">
            Продолжить как гость
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}
