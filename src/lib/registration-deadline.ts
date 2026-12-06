export const REGISTRATION_DEADLINE = "2026-12-06T23:59:00Z";
export const REGISTRATION_CLOSED_MESSAGE = "Les inscriptions sont closes depuis le 6 décembre 2026 à 23 h 59, heure du Sénégal. Merci de votre intérêt pour le GIE VIP BOK GUIS GUIS TRANSPORT SENEGAL.";

export function isRegistrationDeadlineReached(now: number): boolean {
  return now >= Date.parse(REGISTRATION_DEADLINE);
}