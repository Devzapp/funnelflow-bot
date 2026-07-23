// Cliente da "API interna". Todo acesso ao banco e à IA passa por duas Edge
// Functions no Supabase:
//   - admin  → CRUD de páginas/leads + IA (protegida por x-admin-token)
//   - public → só o que o visitante precisa (página ativa + enviar lead)
//
// O navegador NUNCA fala direto com as tabelas nem guarda service_role /
// chave da Anthropic. Aqui só usamos a URL do projeto e a anon key (públicas).

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string || "").replace(/\/$/, "");
const ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || "";

export function apiConfigured(): boolean {
  return Boolean(SUPABASE_URL && ANON_KEY);
}

// --- token do admin (a "senha" = ADMIN_TOKEN do servidor) --------------------
// Guardado em localStorage (não sessionStorage) para valer em TODAS as abas —
// senão a aba nova aberta pelo "Pré-visualizar" não teria o login.
const TOKEN_KEY = "devzapp:admin-token";
let cachedToken: string | null = null;

export function getAdminToken(): string {
  if (cachedToken !== null) return cachedToken;
  let token = localStorage.getItem(TOKEN_KEY) || "";
  // Migração: se havia token na sessão antiga (sessionStorage), promove p/ localStorage.
  if (!token) {
    const legacy = sessionStorage.getItem(TOKEN_KEY);
    if (legacy) {
      token = legacy;
      localStorage.setItem(TOKEN_KEY, legacy);
      sessionStorage.removeItem(TOKEN_KEY);
    }
  }
  cachedToken = token;
  return cachedToken;
}
export function setAdminToken(token: string) {
  cachedToken = token;
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearAdminToken() {
  cachedToken = "";
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}
export function hasAdminToken(): boolean {
  return Boolean(getAdminToken());
}

// --- chamada genérica a uma function -----------------------------------------
async function callFn(fn: "admin" | "public", body: unknown, extraHeaders: Record<string, string> = {}): Promise<any> {
  if (!apiConfigured()) {
    throw new Error(
      "Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env."
    );
  }
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/${fn}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: ANON_KEY,
        Authorization: `Bearer ${ANON_KEY}`,
        ...extraHeaders,
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Não foi possível conectar ao servidor. Verifique sua conexão / a URL do Supabase.");
  }
  let data: any = {};
  try {
    data = await res.json();
  } catch {
    /* resposta sem corpo */
  }
  if (!res.ok) {
    throw new Error(data?.error || `Erro ${res.status}`);
  }
  return data;
}

// Chamada ao admin: injeta o x-admin-token automaticamente. Se a sessão expirou
// (401 com token presente), limpa o login e recarrega para voltar à tela de acesso.
export function admin(body: Record<string, unknown>): Promise<any> {
  const token = getAdminToken();
  return callFn("admin", body, { "x-admin-token": token }).catch((e) => {
    if (token && /unauthorized/i.test(String(e?.message))) {
      clearAdminToken();
      localStorage.removeItem("devzapp:admin-user");
      if (typeof location !== "undefined") location.reload();
    }
    throw e;
  });
}

// Chamada ao admin que retorna um STREAM de texto (usada pela ação "build" da
// IA). Lê os chunks conforme chegam e devolve o texto acumulado — assim gerações
// longas (páginas completas) não estouram o timeout do gateway (504).
export async function adminBuildStream(
  body: Record<string, unknown>,
  onProgress?: (soFar: string) => void
): Promise<string> {
  if (!apiConfigured()) {
    throw new Error("Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.");
  }
  const token = getAdminToken();
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/admin`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: ANON_KEY,
        Authorization: `Bearer ${ANON_KEY}`,
        "x-admin-token": token,
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Não foi possível conectar ao servidor. Verifique sua conexão / a URL do Supabase.");
  }
  if (!res.ok) {
    let data: any = {};
    try {
      data = await res.json();
    } catch {
      /* sem corpo */
    }
    if (token && res.status === 401) {
      clearAdminToken();
      localStorage.removeItem("devzapp:admin-user");
      if (typeof location !== "undefined") location.reload();
    }
    throw new Error(data?.error || `Erro ${res.status}`);
  }
  if (!res.body) return await res.text();
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let out = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    out += dec.decode(value, { stream: true });
    onProgress?.(out);
  }
  return out;
}

// Chamada à API pública (sem token).
export function publicApi(body: Record<string, unknown>): Promise<any> {
  return callFn("public", body);
}

// Sobe um recorte (base64) para o bucket page-assets e devolve a URL pública.
// A URL é montada com a SUPABASE_URL do front — vale local e na nuvem.
export async function uploadPageAsset(
  pageId: string,
  id: string,
  dataBase64: string,
  contentType = "image/jpeg"
): Promise<string> {
  const { path } = await admin({ action: "asset.upload", pageId, id, dataBase64, contentType });
  return `${SUPABASE_URL}/storage/v1/object/public/pages-assets/${path}`;
}

// Login por email + senha. Devolve o usuário e guarda o token de sessão.
export async function login(
  email: string,
  password: string
): Promise<{ email: string; name?: string; role: "super_admin" | "editor" }> {
  const { token, user } = await callFn("admin", { action: "auth.login", email, password });
  setAdminToken(token);
  return user;
}

// Confirma que o token de sessão ainda é válido (usado ao abrir o admin).
export async function verifyAdminToken(token: string): Promise<boolean> {
  try {
    await callFn("admin", { action: "ping" }, { "x-admin-token": token });
    return true;
  } catch {
    return false;
  }
}
