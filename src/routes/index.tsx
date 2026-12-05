import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, ShieldCheck, Smartphone, Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { registrationSchema, formatPlate } from "@/lib/registration-schema";
import { submitRegistration, fetchRegistrationsOpen } from "@/lib/registration-submit";
import { useQuery } from "@tanstack/react-query";
import { BrandLogo } from "@/components/brand-logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Recensement des chauffeurs — GIE VIP Transport Sénégal" },
      { name: "description", content: "Inscrivez-vous gratuitement au recensement officiel des chauffeurs du GIE VIP BOK GUIS GUIS TRANSPORT SENEGAL." },
      { property: "og:title", content: "Recensement des chauffeurs — GIE VIP Transport Sénégal" },
      { property: "og:description", content: "Inscription rapide au recensement officiel des chauffeurs du GIE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Fields = "lastName" | "firstName" | "phone" | "plate" | "vehicleColor" | "consent";

function Index() {
  const [startedAt] = useState(() => Date.now());
  const [values, setValues] = useState({ lastName: "", firstName: "", phone: "", plate: "", vehicleColor: "", website: "" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [reference, setReference] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const open = useQuery({ queryKey: ["registrations-open"], queryFn: fetchRegistrationsOpen });
  const closed = open.data === false;

  const mutation = useMutation({
    mutationFn: submitRegistration,
    onSuccess: (res) => {
      if (res.ok) setReference(res.reference);
      else setServerError(res.error);
    },
    onError: () => setServerError("Vérifiez les informations saisies puis réessayez."),
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const parsed = registrationSchema.safeParse({ ...values, consent });
    if (!parsed.success) {
      const next: Partial<Record<Fields, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as Fields | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate({ ...parsed.data, website: values.website, startedAt });
  };

  const field = (id: "lastName" | "firstName" | "phone" | "plate" | "vehicleColor", label: string, { format, ...props }: React.ComponentProps<typeof Input> & { format?: (v: string) => string }) => (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label} <span className="text-destructive">*</span></Label>
      <Input
        id={id}
        value={values[id]}
        onChange={(e) => { const next = format ? format(e.target.value) : e.target.value; setValues((v) => ({ ...v, [id]: next })); }}
        aria-invalid={!!errors[id]}
        className="h-12 text-base"
        {...props}
      />
      {errors[id] && <p className="text-sm text-destructive">{errors[id]}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader right={<Link to="/admin" className="shrink-0 text-xs text-navy-foreground/70 underline-offset-4 hover:underline sm:text-sm">Espace responsables</Link>} />

      <section className="bg-hero text-navy-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-28 pt-10 md:grid-cols-[1fr_auto] md:pt-14">
          <div>
            <p className="mb-3 inline-block rounded-full bg-sn-yellow px-3 py-1 text-xs font-semibold uppercase tracking-wider text-navy">Recensement officiel</p>
            <h1 className="font-display text-3xl font-black leading-tight sm:text-4xl md:text-5xl">Chauffeurs, faites-vous recenser</h1>
            <p className="mt-4 max-w-xl text-base text-navy-foreground/85 sm:text-lg">
              Le GIE VIP BOK GUIS GUIS TRANSPORT SENEGAL constitue la base officielle de ses chauffeurs. L'inscription est gratuite, sans compte et prend moins d'une minute.
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-navy-foreground/90">
              <li className="flex items-center gap-2"><Smartphone className="size-4 text-sn-yellow" /> Depuis votre téléphone</li>
              <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-sn-yellow" /> Données protégées</li>
            </ul>
          </div>
          <BrandLogo size={220} alt="" className="hidden size-56 rounded-full shadow-card ring-4 ring-navy-foreground/20 md:block" />
        </div>
      </section>

      <main className="mx-auto -mt-20 max-w-xl px-4 pb-16">
        <div className="rounded-2xl bg-card p-6 shadow-card sm:p-8">
          {reference ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto size-14 text-sn-green" />
              <h2 className="mt-4 font-display text-2xl font-extrabold">Inscription réussie</h2>
              <p className="mt-3 text-muted-foreground">
                Votre inscription au recensement du GIE VIP BOK GUIS GUIS TRANSPORT SENEGAL a été enregistrée avec succès. Merci pour votre participation.
              </p>
              <div className="mt-6 rounded-xl border-2 border-dashed border-primary/40 bg-secondary p-4">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Votre numéro de référence</p>
                <p className="mt-1 font-display text-2xl font-black text-primary" data-testid="reference">{reference}</p>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">Conservez ce numéro (capture d'écran conseillée).</p>
            </div>
          ) : closed ? (
            <div className="text-center" data-testid="closed">
              <ShieldCheck className="mx-auto size-14 text-primary" />
              <h2 className="mt-4 font-display text-2xl font-extrabold">Inscriptions closes</h2>
              <p className="mt-3 text-muted-foreground">
                Le nombre maximum de 80 chauffeurs recensés est atteint. Merci de votre intérêt pour le GIE VIP BOK GUIS GUIS TRANSPORT SENEGAL.
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-extrabold">Formulaire d'inscription</h2>
                <p className="text-sm text-muted-foreground">Tous les champs sont obligatoires.</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {field("lastName", "Nom", { autoComplete: "family-name", placeholder: "Diop" })}
                {field("firstName", "Prénom", { autoComplete: "given-name", placeholder: "Moussa" })}
              </div>
              {field("phone", "Numéro de téléphone", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "77 123 45 67" })}
              {field("plate", "Matricule automobile du véhicule", { autoCapitalize: "characters", placeholder: "DK-123-AB", format: formatPlate })}
              {field("vehicleColor", "Couleur du véhicule", { placeholder: "Blanc, jaune et noir…" })}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={values.website} onChange={(e) => setValues((v) => ({ ...v, website: e.target.value }))} />
              <div className="space-y-1.5">
                <div className="flex items-start gap-3 rounded-lg bg-muted p-3">
                  <Checkbox id="consent" checked={consent} onCheckedChange={(c) => setConsent(c === true)} className="mt-0.5" />
                  <Label htmlFor="consent" className="text-sm font-normal leading-snug">
                    Je certifie que les informations fournies sont exactes et j'accepte leur utilisation dans le cadre du recensement organisé par le GIE VIP BOK GUIS GUIS TRANSPORT SENEGAL.
                  </Label>
                </div>
                {errors.consent && <p className="text-sm text-destructive">{errors.consent}</p>}
              </div>
              {serverError && <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{serverError}</p>}
              <Button type="submit" size="lg" disabled={mutation.isPending} className="h-14 w-full font-display text-base font-extrabold tracking-wide">
                {mutation.isPending && <Loader2 className="animate-spin" />}
                SOUMETTRE MON INSCRIPTION
              </Button>
            </form>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Vos données sont utilisées uniquement par le GIE dans le cadre du recensement.
        </p>
      </main>
    </div>
  );
}
