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
    const { data: row, error } = await supabaseAdmin
      .from("driver_registrations")
      .insert({ last_name: data.lastName, first_name: data.firstName, phone: data.phone, plate: data.plate, vehicle_color: data.vehicleColor, consent: true })
      .select("reference")
      .single();
    if (error?.code === "23505") {
      const field = error.message.includes("plate") ? "Ce matricule" : "Ce numéro de téléphone";
      return { ok: false as const, error: `${field} est déjà inscrit au recensement.` };
    }
    if (error) {
      console.error("registration insert failed", error.message);
      return { ok: false as const, error: "Enregistrement impossible pour le moment. Réessayez." };
    }
    return { ok: true as const, reference: row.reference };
  });
