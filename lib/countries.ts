export interface Country {
  code: string;
  dialCode: string;
  name: string;
  flag: string;
}

// KZ-only pilot for now — add more entries here once the service expands
// and phone validation in lib/phone.ts should switch on the selected country.
export const COUNTRIES: Country[] = [{ code: "KZ", dialCode: "+7", name: "Казахстан", flag: "🇰🇿" }];
