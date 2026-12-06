import { describe, expect, it } from "vitest";
import { isRegistrationDeadlineReached } from "@/lib/registration-deadline";

describe("clôture du recensement le 6 décembre 2026 à minuit au Sénégal", () => {
  it("reste ouvert avant le 6 décembre à 00 h", () => {
    expect(isRegistrationDeadlineReached(Date.parse("2026-12-05T23:59:59.999Z"))).toBe(false);
  });
  it("ferme dès le 6 décembre à 00 h exactement", () => {
    expect(isRegistrationDeadlineReached(Date.parse("2026-12-06T00:00:00Z"))).toBe(true);
  });
  it("reste fermé après la date même si des places sont disponibles", () => {
    expect(isRegistrationDeadlineReached(Date.parse("2026-12-06T08:09:00Z"))).toBe(true);
  });
});