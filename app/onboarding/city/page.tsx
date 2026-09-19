import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CityPicker from "@/components/CityPicker";
import { getCurrentUser } from "@/lib/session";
import { CITY_COOKIE } from "@/lib/cookies";

export default async function CityOnboardingPage() {
  const user = await getCurrentUser();
  const store = await cookies();
  const alreadyHasCity = user ? !!user.city : !!store.get(CITY_COOKIE)?.value;

  if (alreadyHasCity) {
    redirect("/home");
  }

  return <CityPicker />;
}
