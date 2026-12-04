import { z } from "zod";

// Senegal numbers: 9 digits starting with 7 or 3, optional +221 / 00221 prefix.
export const normalizePhone = (v: string) => v.replace(/[\s.-]/g, "").replace(/^(\+221|00221)/, "");
export const normalizePlate = (v: string) => v.trim().toUpperCase().replace(/\s+/g, " ");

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
    .pipe(z.string().min(4, "Matricule invalide").max(15, "Matricule invalide").regex(/^[A-Z0-9 -]+$/, "Lettres, chiffres et tirets uniquement")),
  vehicleColor: z.string().trim().min(2, "Indiquez la couleur du véhicule").max(30, "Couleur trop longue"),
  consent: z.literal(true, { message: "Vous devez cocher la case de certification" }),
});

export type RegistrationInput = z.input<typeof registrationSchema>;
