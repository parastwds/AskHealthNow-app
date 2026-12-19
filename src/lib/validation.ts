export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

// Formats typed digits as DD / MM / YYYY.
export function maskDob(input: string): string {
  const digits = input.replace(/\D/g, "").slice(0, 8);
  const parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean);
  return parts.join(" / ");
}

// "DD / MM / YYYY" → "YYYY-MM-DD", or null if it is not a real past date.
export function parseDob(masked: string): string | null {
  const digits = masked.replace(/\D/g, "");
  if (digits.length !== 8) return null;
  const day = Number(digits.slice(0, 2));
  const month = Number(digits.slice(2, 4));
  const year = Number(digits.slice(4, 8));
  const date = new Date(Date.UTC(year, month - 1, day));
  const valid =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  if (!valid || year < 1900 || date.getTime() > Date.now()) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const TITLES = /^(dr|mr|mrs|ms|miss|prof)\.?$/i;

// Name parts without honorifics: "Dr. Meera Kapoor" → ["Meera", "Kapoor"].
export const nameParts = (fullName?: string) =>
  (fullName ?? "").trim().split(/\s+/).filter((p) => p && !TITLES.test(p));

export const firstName = (fullName?: string) => nameParts(fullName)[0] ?? "";

export const initials = (fullName?: string) =>
  nameParts(fullName)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
