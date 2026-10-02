export function formatKzt(amount: number): string {
  return `${amount.toLocaleString("ru-RU")} ₸`;
}

// Pages render on the server, which on Vercel runs in UTC — without an
// explicit zone every time on screen would be 5 hours behind Kazakhstan.
const TIME_ZONE = "Asia/Almaty";

export function formatDateTime(date: Date): string {
  return date.toLocaleString("ru-RU", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: TIME_ZONE });
}


// 1 отзыв, 2 отзыва, 5 отзывов
export function plural(n: number, [one, few, many]: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

// "14:05" for today's messages, "2 окт., 14:05" for older ones.
export function formatChatTime(date: Date, now = new Date()): string {
  const day = (d: Date) => d.toLocaleDateString("ru-RU", { timeZone: TIME_ZONE });
  const time = date.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE });
  if (day(date) === day(now)) return time;
  return `${date.toLocaleDateString("ru-RU", { day: "numeric", month: "short", timeZone: TIME_ZONE })}, ${time}`;
}
