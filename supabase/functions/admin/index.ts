// API interna do admin. Todo acesso ao banco passa por aqui usando a
// service_role (ignora RLS). Protegida por x-admin-token (= senha do admin).
// Também guarda a chave da Anthropic e faz a chamada ao Claude (ação "build"),
// para que a chave nunca vá ao navegador.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, json, preflight } from "../_shared/cors.ts";
import { leadFromRow, pageFromRow, pageToRow, slugify, userFromRow } from "../_shared/rows.ts";
import { hashPassword, signToken, verifyPassword, verifyToken } from "../_shared/auth.ts";

// Duração da sessão (7 dias).
const SESSION_TTL = 60 * 60 * 24 * 7;

type Auth = { uid: string; email: string; role: "super_admin" | "editor" };

// Erro com status HTTP (ex.: 403 para falta de permissão).
class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Resolve o usuário a partir do header x-admin-token. Aceita:
//  - o ADMIN_TOKEN mestre (bootstrap) → super_admin "master";
//  - um token de sessão assinado (login por email/senha), validando que o
//    usuário ainda existe e está ativo.
async function resolveAuth(db: any, token: string): Promise<Auth | null> {
  if (!token) return null;
  if (ADMIN_TOKEN && token === ADMIN_TOKEN) {
    return { uid: "master", email: "master", role: "super_admin" };
  }
  const payload = await verifyToken(token, ADMIN_TOKEN);
  if (!payload?.uid) return null;
  const { data: u } = await db
    .from("pages_admin_users")
    .select("id, email, role, active")
    .eq("id", payload.uid)
    .maybeSingle();
  if (!u || !u.active) return null;
  return { uid: u.id, email: u.email, role: u.role };
}

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ADMIN_TOKEN = Deno.env.get("ADMIN_TOKEN") ?? "";
const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY") ?? "";

const db = createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });

// Rotas fixas do app: uma página do construtor NÃO pode usar esses slugs, senão
// ficaria inacessível (a rota fixa tem prioridade em paginas.devzapp.com.br/{slug}).
const RESERVED_SLUGS = new Set([
  "admin", "p", "api", "assets", "static",
  "vsl-oficial", "clinicas", "clinicas-ai", "diagnostico",
]);

async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  const root = base || "pagina";
  let slug = root;
  let n = 1;
  // Tenta root, root-2, root-3... até achar um livre (e não reservado).
  // (poucas páginas — laço simples é suficiente)
  // eslint-disable-next-line no-constant-condition
  while (true) {
    let taken = RESERVED_SLUGS.has(slug);
    if (!taken) {
      const { data } = await db.from("pages_pages").select("id").eq("slug", slug).limit(1);
      taken = (data ?? []).some((r: any) => r.id !== ignoreId);
    }
    if (!taken) return slug;
    n += 1;
    slug = `${root}-${n}`;
  }
}

// Modelo usado na geração das páginas pelo chat. Sonnet: rápido (~1 min por
// página) e ótima qualidade para landing pages.
const BUILD_MODEL = "claude-sonnet-5";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  if (!ADMIN_TOKEN) return json({ error: "ADMIN_TOKEN não configurado no servidor." }, 500);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "JSON inválido" }, 400);
  }
  const { action } = body || {};

  try {
    // --- Login (não exige token) ---------------------------------------------
    if (action === "auth.login") {
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      if (!email || !password) return json({ error: "Informe email e senha." }, 400);
      const { data: u } = await db
        .from("pages_admin_users")
        .select("*")
        .eq("email", email)
        .maybeSingle();
      if (!u || !u.active || !(await verifyPassword(password, u.password_hash))) {
        return json({ error: "Email ou senha inválidos." }, 401);
      }
      const exp = Math.floor(Date.now() / 1000) + SESSION_TTL;
      const token = await signToken({ uid: u.id, email: u.email, role: u.role, exp }, ADMIN_TOKEN);
      return json({ token, user: { email: u.email, name: u.name ?? "", role: u.role } });
    }

    // --- Autenticação de todas as demais ações -------------------------------
    const auth = await resolveAuth(db, req.headers.get("x-admin-token") ?? "");
    if (!auth) return json({ error: "unauthorized" }, 401);
    const requireSuper = () => {
      if (auth.role !== "super_admin") throw new HttpError(403, "Apenas o super admin pode fazer isso.");
    };

    switch (action) {
      case "ping":
        return json({ ok: true });

      case "auth.me":
        return json({ user: { email: auth.email, role: auth.role } });

      case "pages.list": {
        const { data: pages, error } = await db
          .from("pages_pages")
          .select("*")
          .order("updated_at", { ascending: false });
        if (error) throw error;
        const { data: leadRows } = await db.from("pages_leads").select("page_id");
        const counts: Record<string, number> = {};
        (leadRows ?? []).forEach((r: any) => {
          if (r.page_id) counts[r.page_id] = (counts[r.page_id] || 0) + 1;
        });
        return json({
          pages: (pages ?? []).map((p: any) => ({ ...pageFromRow(p), leadCount: counts[p.id] || 0 })),
        });
      }

      case "pages.get": {
        const { data, error } = await db.from("pages_pages").select("*").eq("id", body.id).maybeSingle();
        if (error) throw error;
        return json({ page: data ? pageFromRow(data) : null });
      }

      case "pages.getBySlug": {
        const { data, error } = await db.from("pages_pages").select("*").eq("slug", body.slug).maybeSingle();
        if (error) throw error;
        return json({ page: data ? pageFromRow(data) : null });
      }

      case "pages.create": {
        const slug = await uniqueSlug(slugify(body.slug || body.name));
        const { data, error } = await db
          .from("pages_pages")
          .insert({
            name: body.name || "Nova página",
            slug,
            status: "draft",
            title: body.title ?? body.name ?? "",
            mode: body.mode === "sections" || body.mode === "html" ? body.mode : "blocks",
            blocks: body.blocks ?? [],
          })
          .select("*")
          .single();
        if (error) throw error;
        return json({ page: pageFromRow(data) });
      }

      case "pages.save": {
        const slug = await uniqueSlug(slugify(body.slug || body.name), body.id);
        const row = pageToRow({ ...body, slug });
        const { data, error } = await db.from("pages_pages").update(row).eq("id", body.id).select("*").single();
        if (error) throw error;
        return json({ page: pageFromRow(data) });
      }

      // "Excluir" = apenas DESABILITAR, e só o super admin. A página sai do ar
      // (público) mas continua no banco e pode ser reativada.
      case "pages.delete":
      case "pages.disable": {
        requireSuper();
        const { data, error } = await db
          .from("pages_pages")
          .update({ disabled_at: new Date().toISOString() })
          .eq("id", body.id)
          .select("*")
          .single();
        if (error) throw error;
        return json({ page: pageFromRow(data) });
      }

      case "pages.enable": {
        requireSuper();
        const { data, error } = await db
          .from("pages_pages")
          .update({ disabled_at: null })
          .eq("id", body.id)
          .select("*")
          .single();
        if (error) throw error;
        return json({ page: pageFromRow(data) });
      }

      case "leads.list": {
        let q = db.from("pages_leads").select("*").order("created_at", { ascending: false });
        if (body.pageId) q = q.eq("page_id", body.pageId);
        const { data, error } = await q;
        if (error) throw error;
        return json({ leads: (data ?? []).map(leadFromRow) });
      }

      case "leads.delete": {
        const { error } = await db.from("pages_leads").delete().eq("id", body.id);
        if (error) throw error;
        return json({ ok: true });
      }

      case "fixed.list": {
        // Configurações (pixel) das páginas fixas, por rota.
        const { data, error } = await db.from("pages_fixed_settings").select("*");
        if (error) throw error;
        const map: Record<string, { pixelId: string; pixelEvent: string }> = {};
        (data ?? []).forEach((r: any) => {
          map[r.route] = { pixelId: r.pixel_id ?? "", pixelEvent: r.pixel_event ?? "" };
        });
        return json({ settings: map });
      }

      case "fixed.saveSettings": {
        const route = String(body.route || "").trim();
        if (!route) return json({ error: "route obrigatório" }, 400);
        const { error } = await db.from("pages_fixed_settings").upsert(
          {
            route,
            pixel_id: body.pixelId ?? null,
            pixel_event: body.pixelEvent ?? null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "route" }
        );
        if (error) throw error;
        return json({ ok: true });
      }

      // --- Gerenciamento de usuários (super admin) ---------------------------
      case "users.list": {
        requireSuper();
        const { data, error } = await db
          .from("pages_admin_users")
          .select("id, email, name, role, active, created_at")
          .order("created_at", { ascending: true });
        if (error) throw error;
        return json({ users: (data ?? []).map(userFromRow) });
      }

      case "users.create": {
        requireSuper();
        const email = String(body.email || "").trim().toLowerCase();
        const password = String(body.password || "");
        const role = body.role === "super_admin" ? "super_admin" : "editor";
        if (!email || !/.+@.+\..+/.test(email)) return json({ error: "Email inválido." }, 400);
        if (password.length < 6) return json({ error: "A senha precisa de ao menos 6 caracteres." }, 400);
        const { data: exists } = await db.from("pages_admin_users").select("id").eq("email", email).maybeSingle();
        if (exists) return json({ error: "Já existe um usuário com esse email." }, 400);
        const password_hash = await hashPassword(password);
        const { data, error } = await db
          .from("pages_admin_users")
          .insert({ email, name: body.name ?? "", password_hash, role })
          .select("id, email, name, role, active, created_at")
          .single();
        if (error) throw error;
        return json({ user: userFromRow(data) });
      }

      case "users.update": {
        requireSuper();
        const id = String(body.id || "");
        if (!id) return json({ error: "id obrigatório" }, 400);
        const { data: target } = await db
          .from("pages_admin_users")
          .select("id, role, active")
          .eq("id", id)
          .maybeSingle();
        if (!target) return json({ error: "Usuário não encontrado." }, 404);
        const patch: Record<string, unknown> = {};
        if (body.name !== undefined) patch.name = body.name;
        if (body.role !== undefined) patch.role = body.role === "super_admin" ? "super_admin" : "editor";
        if (body.active !== undefined) patch.active = !!body.active;
        // Não deixe remover/desativar o último super admin ativo (evita lockout).
        const losingSuper =
          target.role === "super_admin" && target.active &&
          ((patch.role !== undefined && patch.role !== "super_admin") || patch.active === false);
        if (losingSuper) {
          const { count } = await db
            .from("pages_admin_users")
            .select("id", { count: "exact", head: true })
            .eq("role", "super_admin")
            .eq("active", true);
          if ((count ?? 0) <= 1) {
            return json({ error: "É preciso manter ao menos um super admin ativo." }, 400);
          }
        }
        const { data, error } = await db
          .from("pages_admin_users")
          .update(patch)
          .eq("id", id)
          .select("id, email, name, role, active, created_at")
          .single();
        if (error) throw error;
        return json({ user: userFromRow(data) });
      }

      case "users.setPassword": {
        requireSuper();
        const id = String(body.id || "");
        const password = String(body.password || "");
        if (!id) return json({ error: "id obrigatório" }, 400);
        if (password.length < 6) return json({ error: "A senha precisa de ao menos 6 caracteres." }, 400);
        const password_hash = await hashPassword(password);
        const { error } = await db.from("pages_admin_users").update({ password_hash }).eq("id", id);
        if (error) throw error;
        return json({ ok: true });
      }

      case "asset.upload": {
        // Recebe um recorte em base64 e salva no bucket público page-assets.
        // Devolve o PATH; o cliente monta a URL pública com a VITE_SUPABASE_URL
        // (que funciona tanto local quanto na nuvem).
        const pageId = String(body.pageId || "avulso").replace(/[^a-zA-Z0-9_-]/g, "");
        const id = String(body.id || "img").replace(/[^a-zA-Z0-9_-]/g, "");
        const ext = (body.contentType === "image/png") ? "png" : (body.contentType === "image/webp" ? "webp" : "jpg");
        const path = `${pageId}/${id}.${ext}`;
        const bin = Uint8Array.from(atob(String(body.dataBase64 || "")), (c) => c.charCodeAt(0));
        const { error } = await db.storage
          .from("pages-assets")
          .upload(path, bin, { contentType: body.contentType || "image/jpeg", upsert: true });
        if (error) throw error;
        return json({ path });
      }

      case "build": {
        // STREAMING: gerações grandes (página completa) levam ~1–2 min. Sem
        // streaming, o gateway derruba a conexão (504). Aqui lemos o SSE da
        // Anthropic e retransmitimos só o texto, em chunks, mantendo a conexão
        // viva. O cliente acumula tudo e faz o parse.
        const maxTokens = Math.min(Math.max(Number(body.maxTokens) || 8000, 1000), 32000);
        if (!ANTHROPIC_API_KEY) return json({ error: "ANTHROPIC_API_KEY não configurada no servidor." }, 500);
        const upstream = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-api-key": ANTHROPIC_API_KEY,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: BUILD_MODEL,
            max_tokens: maxTokens,
            system: body.system,
            messages: body.messages,
            stream: true,
            // Geração de HTML é direta — sem "extended thinking" (tira overhead
            // e começa a escrever na hora).
            thinking: { type: "disabled" },
          }),
        });
        if (!upstream.ok || !upstream.body) {
          let msg = String(upstream.status);
          try {
            const e = await upstream.json();
            msg = e?.error?.message || msg;
          } catch { /* ignore */ }
          return json({ error: `Claude API: ${msg}` }, 502);
        }
        const stream = new ReadableStream({
          async start(controller) {
            const reader = upstream.body!.getReader();
            const dec = new TextDecoder();
            const enc = new TextEncoder();
            let buf = "";
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buf += dec.decode(value, { stream: true });
                let nl: number;
                while ((nl = buf.indexOf("\n")) >= 0) {
                  const line = buf.slice(0, nl).trim();
                  buf = buf.slice(nl + 1);
                  if (!line.startsWith("data:")) continue;
                  const payload = line.slice(5).trim();
                  if (!payload || payload === "[DONE]") continue;
                  try {
                    const ev = JSON.parse(payload);
                    if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta" && ev.delta.text) {
                      controller.enqueue(enc.encode(ev.delta.text));
                    }
                  } catch { /* linha parcial/ignorável */ }
                }
              }
            } catch { /* stream interrompido */ }
            controller.close();
          },
        });
        return new Response(stream, {
          headers: { ...corsHeaders, "content-type": "text/plain; charset=utf-8" },
        });
      }

      default:
        return json({ error: `Ação desconhecida: ${action}` }, 400);
    }
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    return json({ error: (e as Error).message || "Erro interno" }, status);
  }
});
