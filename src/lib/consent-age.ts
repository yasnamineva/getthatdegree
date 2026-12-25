import { homeCountry, type HomeCountry } from "@/lib/home-country";

/**
 * GDPR digital-consent age: 14 in Bulgaria (Personal Data Protection Act).
 * The database repeats it in can_store_data(), so change both together.
 */
export function isUnderConsentAge(birthDate: string | null, today = new Date(), country: Pick<HomeCountry, "digitalConsentAge"> = homeCountry) {
  if (!birthDate) return false;
  const limit = new Date(Date.UTC(today.getUTCFullYear() - country.digitalConsentAge, today.getUTCMonth(), today.getUTCDate()));
  return new Date(`${birthDate}T00:00:00Z`) > limit;
}
