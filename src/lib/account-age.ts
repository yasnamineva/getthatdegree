/**
 * Accounts are for people applying to university: 16 and over. It is also the highest age any EU
 * country may set for agreeing to data processing alone (GDPR Article 8), so one rule fits them all.
 * The database repeats it in can_store_data(), so change both together.
 */
export const accountAge = 16;

export function isTooYoung(birthDate: string | null, today = new Date()) {
  if (!birthDate) return false;
  const limit = new Date(Date.UTC(today.getUTCFullYear() - accountAge, today.getUTCMonth(), today.getUTCDate()));
  return new Date(`${birthDate}T00:00:00Z`) > limit;
}
