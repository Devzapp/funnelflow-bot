// Leads (submissões de formulário). Persistidos no banco via API interna.
// - submitLead: chamado na página pública (Edge Function "public", sem token)
// - listLeads / deleteLead: painel admin (Edge Function "admin", com token)

import { admin, publicApi } from "./api";

export type Lead = {
  id: string;
  pageId: string;
  pageName: string;
  slug: string;
  name: string;
  email: string;
  phone: string;
  createdAt: number;
};

export type LeadInput = { name: string; email: string; phone: string };

// Enviado pelo visitante da página pública. Só precisa do slug — o servidor
// confere se a página está ativa e preenche o resto.
export async function submitLead(slug: string, data: LeadInput): Promise<void> {
  await publicApi({
    action: "submitLead",
    slug,
    name: data.name,
    email: data.email,
    phone: data.phone,
  });
}

export async function listLeads(pageId?: string): Promise<Lead[]> {
  const { leads } = await admin({ action: "leads.list", pageId });
  return leads as Lead[];
}

export async function deleteLead(id: string): Promise<void> {
  await admin({ action: "leads.delete", id });
}

export function leadsToCsv(leads: Lead[]): string {
  const header = ["Data", "Página", "Nome", "E-mail", "Telefone"];
  const rows = leads.map((l) => [
    new Date(l.createdAt).toLocaleString("pt-BR"),
    l.pageName,
    l.name,
    l.email,
    l.phone,
  ]);
  const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
  return [header, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
}
