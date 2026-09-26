import { redirect } from "next/navigation";
import CityPicker from "@/components/CityPicker";
import { getViewerCity } from "@/lib/session";

export default async function CityOnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ change?: string }>;
}) {
  const { change } = await searchParams;
  const currentCity = await getViewerCity();

  // First-time onboarding skips straight past once a city is set; an
  // explicit "change city" link (?change=1) lets people pick again.
  if (currentCity && !change) redirect("/home");

  return <CityPicker initialCity={change ? currentCity : undefined} />;
}
