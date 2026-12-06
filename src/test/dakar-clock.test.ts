import { describe, expect, it } from "vitest";
import { getDakarClock } from "@/lib/dakar-clock";

describe("heure du Sénégal", () => {
  it("affiche minuit le 6 décembre à Dakar indépendamment du fuseau du téléphone", () => {
    const clock = getDakarClock(new Date("2026-12-06T01:00:00+01:00"));
    expect(clock.time).toBe("00:00:00");
    expect(clock.day).toBe("dimanche 6 décembre 2026");
  });
});