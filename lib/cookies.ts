export const GUEST_COOKIE = "komekshi_guest";
export const CITY_COOKIE = "komekshi_city";

const YEAR_S = 60 * 60 * 24 * 365;

export const PERSISTENT_COOKIE_OPTS = {
  httpOnly: true as const,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: YEAR_S,
  path: "/",
};
