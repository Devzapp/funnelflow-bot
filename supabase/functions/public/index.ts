// API pública (sem token). Só expõe o que o visitante precisa:
// - getPage: retorna a página SOMENTE se status === 'active'
// - submitLead: grava um lead
// Usa service_role internamente, mas nunca devolve páginas em rascunho nem
// permite ler/listar leads.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { json, preflight } from "../_shared/cors.ts";
import { pageFromRow } from "../_shared/rows.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const db = createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });

function clean(v: unknown): string {
  return typeof v === "string" ? v.trim().slice(0, 300) : "";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "JSON inválido" }, 400);
  }

  try {
    switch (body?.action) {
      case "getPage": {
        const { data, error } = await db
          .from("pages_pages")
          .select("*")
          .eq("slug", body.slug)
          .eq("status", "active")
          .is("disabled_at", null)
          .maybeSingle();
        if (error) throw error;
        return json({ page: data ? pageFromRow(data) : null });
      }

      case "fixedSettings": {
        // Pixel de uma página fixa (leitura pública para injetar na página).
        const route = String(body.route || "").trim();
        const { data, error } = await db
          .from("pages_fixed_settings")
          .select("pixel_id, pixel_event")
          .eq("route", route)
          .maybeSingle();
        if (error) throw error;
        return json({ pixelId: data?.pixel_id ?? "", pixelEvent: data?.pixel_event ?? "" });
      }

      case "submitLead": {
        const slug = clean(body.slug);
        if (!slug) return json({ error: "slug obrigatório" }, 400);
        // Confirma que a página existe e está ativa antes de gravar.
        const { data: page, error: perr } = await db
          .from("pages_pages")
          .select("id, name, status, disabled_at")
          .eq("slug", slug)
          .maybeSingle();
        if (perr) throw perr;
        if (!page || page.status !== "active" || page.disabled_at) return json({ error: "Página indisponível" }, 404);

        const { error } = await db.from("pages_leads").insert({
          page_id: page.id,
          page_name: page.name,
          slug,
          name: clean(body.name),
          email: clean(body.email),
          phone: clean(body.phone),
        });
        if (error) throw error;
        return json({ ok: true });
      }

      default:
        return json({ error: `Ação desconhecida: ${body?.action}` }, 400);
    }
  } catch (e) {
    return json({ error: (e as Error).message || "Erro interno" }, 500);
  }
});
