import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { registrationSchema } from "./registration-schema";

const submitSchema = registrationSchema.extend({
  website: z.string().max(0).optional(), // honeypot: bots fill it
  startedAt: z.number(),
});

export const submitRegistration = createServerFn({ method: "POST" })
  .inputValidator((d) => submitSchema.parse(d))
  .handler(async ({ data }) => {
    if (Date.now() - data.startedAt < 3000) {
      return { ok: false as const, error: "Envoi trop rapide, veuillez réessayer." };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await supabaseAdmin
      .from("driver_registrations")
      .select("id", { count: "exact", head: true })
      .eq("phone", data.phone)
      .gte("created_at", since);
    if ((count ?? 0) >= 2) {
      return { ok: false as const, error: "Trop d'inscriptions avec ce numéro. Réessayez plus tard." };
    }
    const { data: row, error } = await supabaseAdmin
      .from("driver_registrations")
      .insert({ last_name: data.lastName, first_name: data.firstName, phone: data.phone, plate: data.plate, consent: true })
      .select("reference")
      .single();
    if (error) {
      console.error("registration insert failed", error.message);
      return { ok: false as const, error: "Enregistrement impossible pour le moment. Réessayez." };
    }
    return { ok: true as const, reference: row.reference };
  });
