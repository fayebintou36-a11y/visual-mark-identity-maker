import { z } from "zod";

// Senegal numbers: 9 digits starting with 7 or 3, optional +221 / 00221 prefix.
export const normalizePhone = (v: string) => v.replace(/[\s.-]/g, "").replace(/^(\+221|00221)/, "");
// Senegalese plate: 2 letters, digits, 2 letters, shown as DK-123-AB. Formats as the user types.
export const formatPlate = (v: string) => {
  const raw = v.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = raw.match(/^([A-Z]{0,2})(\d{0,4})([A-Z]{0,2})/);
  if (!m) return raw;
  return [m[1], m[2], m[3]].filter(Boolean).join("-");
};
export const normalizePlate = (v: string) => formatPlate(v.trim());

export const registrationSchema = z.object({
  lastName: z.string().trim().min(2, "Nom trop court").max(60, "Nom trop long"),
  firstName: z.string().trim().min(2, "Prénom trop court").max(60, "Prénom trop long"),
  phone: z
    .string()
    .transform(normalizePhone)
    .pipe(z.string().regex(/^[37]\d{8}$/, "Numéro sénégalais invalide (ex : 77 123 45 67)")),
  plate: z
    .string()
    .transform(normalizePlate)
    .pipe(z.string().regex(/^[A-Z]{2}-\d{3,4}-[A-Z]{2}$/, "Format attendu : DK-123-AB")),
  vehicleColor: z.string().trim().min(2, "Indiquez la couleur du véhicule").max(30, "Couleur trop longue"),
  consent: z.literal(true, { message: "Vous devez cocher la case de certification" }),
});

export type RegistrationInput = z.input<typeof registrationSchema>;
