import { supabase } from "@/integrations/supabase/client";
import type { z } from "zod";
import type { registrationSchema } from "./registration-schema";
import { isRegistrationDeadlineReached, REGISTRATION_CLOSED_MESSAGE } from "./registration-deadline";

type Data = z.output<typeof registrationSchema> & { website: string; startedAt: number };
export type SubmitResult = { ok: true; reference: string } | { ok: false; error: string };

// Calls the submit_registration DB function directly so it works on any host (Lovable, Vercel, Netlify).
export async function submitRegistration(data: Data): Promise<SubmitResult> {
  if (isRegistrationDeadlineReached(Date.now())) return { ok: false, error: REGISTRATION_CLOSED_MESSAGE };
  if (data.website) return { ok: false, error: "Envoi refusé." };
  if (Date.now() - data.startedAt < 3000) return { ok: false, error: "Envoi trop rapide, veuillez réessayer." };
  const { data: ref, error } = await supabase.rpc("submit_registration", {
    _last_name: data.lastName, _first_name: data.firstName, _phone: data.phone, _plate: data.plate, _vehicle_color: data.vehicleColor,
  });
  if (error?.code === "P0006") return { ok: false, error: REGISTRATION_CLOSED_MESSAGE };
  if (error?.code === "P0080") return { ok: false, error: "Les inscriptions sont closes : le nombre maximum de 80 chauffeurs est atteint." };
  if (error?.code === "23505") {
    const field = error.message.includes("plate") ? "Ce matricule" : "Ce numéro de téléphone";
    return { ok: false, error: `${field} est déjà inscrit au recensement.` };
  }
  if (error || !ref) return { ok: false, error: "Enregistrement impossible pour le moment. Réessayez." };
  return { ok: true, reference: ref as string };
}

export const MAX_REGISTRATIONS = 80;

export async function fetchRegistrationsOpen(): Promise<boolean> {
  const { data, error } = await supabase.rpc("registrations_open");
  if (error) return !isRegistrationDeadlineReached(Date.now()); // the DB still enforces both closure rules
  return data === true;
}
