import { describe, expect, it } from "vitest";
import { isRegistrationDeadlineReached } from "@/lib/registration-deadline";

describe("clôture du recensement le 6 décembre 2026 à 23 h 59 au Sénégal", () => {
  it("reste ouvert avant le 6 décembre à 23 h 59", () => {
    expect(isRegistrationDeadlineReached(Date.parse("2026-12-06T23:58:59.999Z"))).toBe(false);
  });
  it("ferme dès le 6 décembre à 23 h 59 exactement", () => {
    expect(isRegistrationDeadlineReached(Date.parse("2026-12-06T23:59:00Z"))).toBe(true);
  });
  it("reste fermé après la date même si des places sont disponibles", () => {
    expect(isRegistrationDeadlineReached(Date.parse("2026-12-07T08:09:00Z"))).toBe(true);
  });
});
