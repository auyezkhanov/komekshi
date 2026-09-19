export function normalizePhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("8") && digits.length === 11) {
    digits = "7" + digits.slice(1);
  }
  if (digits.startsWith("7") && digits.length === 11) {
    return "+" + digits;
  }
  if (digits.length === 10) {
    return "+7" + digits;
  }
  return "+" + digits;
}

export function isValidPhone(phone: string): boolean {
  return /^\+7\d{10}$/.test(phone);
}

// Formats the local-part-only input as the user types: "777 123 45 67"
export function formatPhoneInputValue(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 10);
  const parts = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 8), digits.slice(8, 10)].filter(
    Boolean
  );
  return parts.join(" ");
}

// Pasted numbers often include the country code the selector already shows
// (e.g. "+7 777 123 45 67" or the domestic "8 777 123 45 67") — strip that
// leading digit first so it isn't mistaken for the start of the 10-digit
// local number and silently shift/truncate the real one.
export function stripPastedCountryCode(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) {
    return digits.slice(1);
  }
  return digits;
}

export function formatPhoneForDisplay(phone: string): string {
  const match = phone.match(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/);
  if (!match) return phone;
  const [, a, b, c, d] = match;
  return `+7 ${a} ${b} ${c} ${d}`;
}

// e.g. +77771234567 -> "+7 777 *** ** 67"
export function maskPhoneForDisplay(phone: string): string {
  const match = phone.match(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/);
  if (!match) return phone;
  const [, a, , , d] = match;
  return `+7 ${a} *** ** ${d}`;
}
