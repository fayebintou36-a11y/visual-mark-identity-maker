import { describe, expect, it } from "vitest";
import { registrationSchema, formatPlate } from "@/lib/registration-schema";

const base = { lastName: "Diop", firstName: "Moussa", phone: "+221 77 123 45 67", plate: "dk 1234 ab", vehicleColor: "Blanc", consent: true };

describe("registrationSchema", () => {
  it("accepte une inscription valide et normalise", () => {
    const r = registrationSchema.parse(base);
    expect(r.phone).toBe("771234567");
    expect(r.plate).toBe("DK-1234-AB");
  });
  it("accepte un matricule à 3 chiffres", () => {
    const r = registrationSchema.safeParse({ ...base, plate: "dk-123-ab" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.plate).toBe("DK-123-AB");
  });
  it("refuse un matricule incomplet", () => {
    expect(registrationSchema.safeParse({ ...base, plate: "DK12" }).success).toBe(false);
  });
  it("refuse sans case cochée", () => {
    expect(registrationSchema.safeParse({ ...base, consent: false }).success).toBe(false);
  });
  it("refuse un numéro invalide", () => {
    expect(registrationSchema.safeParse({ ...base, phone: "12345" }).success).toBe(false);
  });
});

describe("formatPlate", () => {
  it("place un tiret après les deux lettres et avant les deux dernières", () => {
    expect(formatPlate("dk1234ab")).toBe("DK-1234-AB");
    expect(formatPlate("DK 123 AB")).toBe("DK-123-AB");
    expect(formatPlate("DK-123-AB")).toBe("DK-123-AB");
    expect(formatPlate("DK")).toBe("DK");
    expect(formatPlate("DK1")).toBe("DK-1");
  });
});
