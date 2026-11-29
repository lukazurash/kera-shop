// Georgian market helpers: cities and phone numbers.

export const CITIES = [
  "Tbilisi", "Batumi", "Kutaisi", "Rustavi", "Zugdidi", "Gori", "Poti", "Kobuleti", "Khashuri", "Samtredia",
  "Senaki", "Zestaponi", "Marneuli", "Telavi", "Akhaltsikhe", "Ozurgeti", "Kaspi", "Chiatura", "Tskaltubo",
  "Sagarejo", "Gardabani", "Borjomi", "Bolnisi", "Akhalkalaki", "Gurjaani", "Mtskheta", "Kvareli", "Lagodekhi",
  "Signagi", "Mestia",
] as const;

export const OTHER_CITY = "Other";

export function citySlug(name: string): string {
  return name.toLowerCase();
}

export function isKnownCity(value: string): boolean {
  return value === OTHER_CITY || CITIES.some((c) => citySlug(c) === value.toLowerCase());
}

/**
 * Normalises a Georgian phone number to "+995 5XX XX XX XX" (mobile) or "+995 32 2XX XX XX" (Tbilisi landline).
 * Accepts spaces, dashes, brackets, a leading 0 for landlines, and the 995 / +995 / 00995 prefixes.
 * Returns null when it is not a valid Georgian number (9 national digits, starting with 3, 4 or 5).
 */
export function normalizeGeorgianPhone(input: string): string | null {
  let d = input.replace(/[\s\-().]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("00")) d = d.slice(2);
  if (!/^\d+$/.test(d)) return null;
  if (d.startsWith("995")) d = d.slice(3);
  else if (d.length === 10 && d.startsWith("0")) d = d.slice(1);
  if (!/^[345]\d{8}$/.test(d)) return null;
  if (d.startsWith("5")) return `+995 ${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 7)} ${d.slice(7)}`;
  return `+995 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 7)} ${d.slice(7)}`;
}
