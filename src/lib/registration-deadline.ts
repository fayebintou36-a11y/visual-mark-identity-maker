export const REGISTRATION_DEADLINE = "2026-12-06T00:00:00Z";
export const REGISTRATION_CLOSED_MESSAGE = "Les inscriptions sont closes depuis le 6 décembre 2026 à 00 h, heure du Sénégal. Merci de votre intérêt pour le GIE VIP BOK GUIS GUIS TRANSPORT SENEGAL.";

export function isRegistrationDeadlineReached(now: number): boolean {
  return now >= Date.parse(REGISTRATION_DEADLINE);
}