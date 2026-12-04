import { describe, expect, it } from "vitest";
import { registrationSchema } from "@/lib/registration-schema";

const base = { lastName: "Diop", firstName: "Moussa", phone: "+221 77 123 45 67", plate: "dk 1234 ab", vehicleColor: "Blanc", consent: true };

describe("registrationSchema", () => {
  it("accepte une inscription valide et normalise", () => {
    const r = registrationSchema.parse(base);
    expect(r.phone).toBe("771234567");
    expect(r.plate).toBe("DK 1234 AB");
  });
  it("refuse sans case cochée", () => {
    expect(registrationSchema.safeParse({ ...base, consent: false }).success).toBe(false);
  });
  it("refuse un numéro invalide", () => {
    expect(registrationSchema.safeParse({ ...base, phone: "12345" }).success).toBe(false);
  });
});
