import { redirect } from "next/navigation";
import PhoneAuthFlow from "@/components/PhoneAuthFlow";
import { getCurrentUser } from "@/lib/session";

export default async function AuthPage() {
  const user = await getCurrentUser();

  // Only an already-authenticated user gets bounced away — a guest clicking
  // "Войти" must always reach the phone form, even if they already picked a
  // guest city (that's exactly how a guest converts to a real account).
  if (user) {
    redirect(user.city ? "/home" : "/onboarding/city");
  }

  return <PhoneAuthFlow />;
}
