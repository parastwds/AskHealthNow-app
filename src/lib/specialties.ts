// The only specialties the app offers, in the order they’re shown.
export const SPECIALTIES = [
  "General physician",
  "Cardiology",
  "Dermatology",
  "Gastroenterology",
  "Gynecology",
  "Pediatrics",
  "Orthopedics",
  "Neurology",
  "ENT",
  "Ophthalmology",
  "Dentistry",
  "Psychiatry",
];

// Older profiles were typed by hand, so accept shortened names such as "Dermat".
export function toSpecialty(text?: string): string | undefined {
  const typed = text?.trim().toLowerCase();
  if (!typed) return undefined;
  return SPECIALTIES.find((s) => {
    const name = s.toLowerCase();
    return name === typed || (typed.length >= 4 && name.startsWith(typed));
  });
}
