import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { toast } from "sonner";
import { Download, FileSpreadsheet, LogOut, Pencil, Search, Trash2, Users, Loader2, History } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { registrationSchema, formatPlate } from "@/lib/registration-schema";
import { exportCsv, exportXlsx } from "@/lib/export";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Espace responsables — GIE VIP Transport Sénégal" },
      { name: "description", content: "Tableau de bord du recensement des chauffeurs." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Espace responsables — GIE VIP Transport Sénégal" },
      { property: "og:description", content: "Tableau de bord du recensement des chauffeurs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

type Reg = { id: string; reference: string; last_name: string; first_name: string; phone: string; plate: string; vehicle_color: string; created_at: string; updated_at: string };

function AdminPage() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    supabase.auth.getSession().then(({ data: d }) => setSession(d.session));
    return () => data.subscription.unsubscribe();
  }, []);

  const signOut = session ? (
    <Button size="sm" variant="secondary" onClick={() => supabase.auth.signOut()}><LogOut /> Déconnexion</Button>
  ) : null;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader right={signOut} />
      {session === undefined ? (
        <div className="flex justify-center p-16"><Loader2 className="animate-spin text-primary" /></div>
      ) : session ? (
        <Dashboard userId={session.user.id} />
      ) : (
        <LoginForm />
      )}
    </div>
  );
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (err) setError("Email ou mot de passe incorrect.");
  };
  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-card p-6 shadow-card">
        <h1 className="font-display text-xl font-extrabold">Espace responsables</h1>
        <p className="text-sm text-muted-foreground">Accès réservé aux responsables du GIE.</p>
        <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="space-y-1.5"><Label htmlFor="password">Mot de passe</Label><Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>{loading && <Loader2 className="animate-spin" />}Se connecter</Button>
      </form>
    </main>
  );
}

async function fetchAll(): Promise<Reg[]> {
  const out: Reg[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from("driver_registrations").select("*").order("created_at", { ascending: false }).range(from, from + 999);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) return out;
  }
}

function Dashboard({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const role = useQuery({
    queryKey: ["role", userId],
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
      return !!data;
    },
  });
  const regs = useQuery({ queryKey: ["registrations"], queryFn: fetchAll, enabled: role.data === true });
  const audit = useQuery({
    queryKey: ["audit"],
    enabled: role.data === true,
    queryFn: async () => {
      const { data, error } = await supabase.from("registration_audit").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data;
    },
  });

  const [q, setQ] = useState("");
  const [plate, setPlate] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [editing, setEditing] = useState<Reg | null>(null);
  const [deleting, setDeleting] = useState<Reg | null>(null);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    const p = plate.trim().toUpperCase().replace(/[\s-]/g, "");
    return (regs.data ?? []).filter((r) => {
      if (t && ![r.last_name, r.first_name, r.phone, `${r.first_name} ${r.last_name}`].some((v) => v.toLowerCase().includes(t))) return false;
      if (p && !r.plate.replace(/[\s-]/g, "").includes(p)) return false;
      const d = r.created_at.slice(0, 10);
      if (from && d < from) return false;
      if (to && d > to) return false;
      return true;
    });
  }, [regs.data, q, plate, from, to]);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["registrations"] });
    qc.invalidateQueries({ queryKey: ["audit"] });
  };
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("driver_registrations").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Inscription supprimée"); setDeleting(null); invalidate(); },
    onError: () => toast.error("Suppression impossible"),
  });

  if (role.isLoading) return <div className="flex justify-center p-16"><Loader2 className="animate-spin text-primary" /></div>;
  if (!role.data) return <p className="p-16 text-center text-muted-foreground">Ce compte n'a pas accès au tableau de bord.</p>;

  const today = new Date().toISOString().slice(0, 10);
  const todayCount = (regs.data ?? []).filter((r) => r.created_at.slice(0, 10) === today).length;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Chauffeurs recensés" value={regs.data?.length ?? "…"} icon={<Users className="text-primary" />} />
        <Stat label="Inscriptions aujourd'hui" value={regs.data ? todayCount : "…"} />
        <Stat label="Résultats affichés" value={regs.data ? filtered.length : "…"} />
      </div>

      <Tabs defaultValue="list">
        <TabsList><TabsTrigger value="list">Inscriptions</TabsTrigger><TabsTrigger value="audit"><History className="size-4" /> Historique</TabsTrigger></TabsList>
        <TabsContent value="list" className="space-y-4">
          <div className="grid gap-3 rounded-xl bg-card p-4 shadow-sm md:grid-cols-[2fr_1fr_1fr_1fr]">
            <div className="relative"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input className="pl-9" placeholder="Nom, prénom ou téléphone" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <Input placeholder="Matricule" value={plate} onChange={(e) => setPlate(e.target.value)} />
            <Input type="date" aria-label="Du" value={from} onChange={(e) => setFrom(e.target.value)} />
            <Input type="date" aria-label="Au" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => exportXlsx(filtered)} disabled={!filtered.length}><FileSpreadsheet /> Exporter Excel</Button>
            <Button variant="outline" onClick={() => exportCsv(filtered)} disabled={!filtered.length}><Download /> Exporter CSV</Button>
          </div>
          <div className="overflow-x-auto rounded-xl bg-card shadow-sm">
            <Table>
              <TableHeader><TableRow><TableHead>Référence</TableHead><TableHead>Nom</TableHead><TableHead>Prénom</TableHead><TableHead>Téléphone</TableHead><TableHead>Matricule</TableHead><TableHead>Couleur</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {regs.isLoading && <TableRow><TableCell colSpan={8} className="text-center">Chargement…</TableCell></TableRow>}
                {regs.data && !filtered.length && <TableRow><TableCell colSpan={8} className="py-10 text-center text-muted-foreground">Aucune inscription</TableCell></TableRow>}
                {filtered.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.reference}</TableCell>
                    <TableCell className="font-medium">{r.last_name}</TableCell>
                    <TableCell>{r.first_name}</TableCell>
                    <TableCell>{r.phone}</TableCell>
                    <TableCell>{r.plate}</TableCell>
                    <TableCell>{r.vehicle_color}</TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{new Date(r.created_at).toLocaleString("fr-FR")}</TableCell>
                    <TableCell className="whitespace-nowrap text-right">
                      <Button size="icon" variant="ghost" aria-label="Modifier" onClick={() => setEditing(r)}><Pencil /></Button>
                      <Button size="icon" variant="ghost" aria-label="Supprimer" onClick={() => setDeleting(r)}><Trash2 className="text-destructive" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
        <TabsContent value="audit">
          <div className="overflow-x-auto rounded-xl bg-card shadow-sm">
            <Table>
              <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Action</TableHead><TableHead>Référence</TableHead><TableHead>Par</TableHead><TableHead>Détail</TableHead></TableRow></TableHeader>
              <TableBody>
                {audit.data && !audit.data.length && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Aucune modification pour l'instant</TableCell></TableRow>}
                {audit.data?.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="whitespace-nowrap text-sm">{new Date(a.created_at).toLocaleString("fr-FR")}</TableCell>
                    <TableCell className="capitalize">{a.action}</TableCell>
                    <TableCell className="font-mono text-xs">{a.reference}</TableCell>
                    <TableCell className="text-sm">{a.actor_email ?? "—"}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{describe(a.before_data, a.after_data)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      {editing && <EditDialog reg={editing} onClose={() => setEditing(null)} onSaved={invalidate} />}
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette inscription ?</AlertDialogTitle>
            <AlertDialogDescription>{deleting && `${deleting.first_name} ${deleting.last_name} — ${deleting.reference}. La suppression sera enregistrée dans l'historique.`}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); if (deleting) del.mutate(deleting.id); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}

const LABELS: Record<string, string> = { last_name: "Nom", first_name: "Prénom", phone: "Téléphone", plate: "Matricule", vehicle_color: "Couleur" };
function describe(before: unknown, after: unknown) {
  const b = (before ?? {}) as Record<string, unknown>;
  if (!after) return `${String(b["first_name"] ?? "")} ${String(b["last_name"] ?? "")} · ${String(b["plate"] ?? "")}`;
  const a = after as Record<string, unknown>;
  return Object.keys(LABELS).filter((k) => b[k] !== a[k]).map((k) => `${LABELS[k]} : ${String(b[k])} → ${String(a[k])}`).join(" ; ") || "—";
}

function Stat({ label, value, icon }: { label: string; value: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between text-sm text-muted-foreground">{label}{icon}</div>
      <p className="mt-2 font-display text-3xl font-black">{value}</p>
    </div>
  );
}

function EditDialog({ reg, onClose, onSaved }: { reg: Reg; onClose: () => void; onSaved: () => void }) {
  const [v, setV] = useState({ lastName: reg.last_name, firstName: reg.first_name, phone: reg.phone, plate: reg.plate, vehicleColor: reg.vehicle_color });
  const [error, setError] = useState<string | null>(null);
  const save = useMutation({
    mutationFn: async () => {
      const p = registrationSchema.safeParse({ ...v, consent: true });
      if (!p.success) throw new Error(p.error.issues[0]?.message ?? "Données invalides");
      const { error: err } = await supabase.from("driver_registrations").update({ last_name: p.data.lastName, first_name: p.data.firstName, phone: p.data.phone, plate: p.data.plate, vehicle_color: p.data.vehicleColor }).eq("id", reg.id);
      if (err?.code === "23505") throw new Error(err.message.includes("plate") ? "Ce matricule est déjà utilisé par une autre inscription." : "Ce numéro est déjà utilisé par une autre inscription.");
      if (err) throw new Error("Enregistrement impossible");
    },
    onSuccess: () => { toast.success("Inscription modifiée"); onSaved(); onClose(); },
    onError: (e) => setError(e.message),
  });
  const f = (k: keyof typeof v, label: string) => (
    <div className="space-y-1.5"><Label htmlFor={`e-${k}`}>{label}</Label><Input id={`e-${k}`} value={v[k]} onChange={(e) => { const next = k === "plate" ? formatPlate(e.target.value) : e.target.value; setV((s) => ({ ...s, [k]: next })); }} /></div>
  );
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Modifier {reg.reference}</DialogTitle></DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">{f("lastName", "Nom")}{f("firstName", "Prénom")}{f("phone", "Téléphone")}{f("plate", "Matricule")}{f("vehicleColor", "Couleur du véhicule")}</div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending && <Loader2 className="animate-spin" />}Enregistrer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
