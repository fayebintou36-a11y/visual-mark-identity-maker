export type ExportRow = { reference: string; last_name: string; first_name: string; phone: string; plate: string; vehicle_color: string; created_at: string };

const toTable = (rows: ExportRow[]) => [
  ["Référence", "Nom", "Prénom", "Téléphone", "Matricule", "Couleur", "Date d'inscription"],
  ...rows.map((r) => [r.reference, r.last_name, r.first_name, r.phone, r.plate, r.vehicle_color, new Date(r.created_at).toLocaleString("fr-FR")]),
];

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCsv(rows: ExportRow[]) {
  const csv = toTable(rows).map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
  download(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }), `recensement-chauffeurs-${new Date().toISOString().slice(0, 10)}.csv`);
}

export async function exportXlsx(rows: ExportRow[]) {
  const XLSX = await import("xlsx");
  const ws = XLSX.utils.aoa_to_sheet(toTable(rows));
  ws["!cols"] = [{ wch: 18 }, { wch: 20 }, { wch: 20 }, { wch: 14 }, { wch: 14 }, { wch: 16 }, { wch: 22 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Chauffeurs");
  XLSX.writeFile(wb, `recensement-chauffeurs-${new Date().toISOString().slice(0, 10)}.xlsx`);
}
