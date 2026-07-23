import * as React from "react";
import * as Icons from "lucide-react";
import { apiConfigured, clearAdminToken, hasAdminToken, login } from "@/lib/api";
import { clearCurrentUser, setCurrentUser } from "@/lib/auth";

// Trava de acesso ao admin. Agora o acesso é por EMAIL + SENHA de um usuário
// cadastrado (tabela admin_users). O login é verificado pela Edge Function
// "admin" (ação auth.login), que devolve um token de sessão assinado; esse token
// acompanha toda chamada à API interna (header x-admin-token). Nenhuma tabela é
// acessível sem ele — a segurança é no servidor, não no navegador.

export function isAdminUnlocked(): boolean {
  return hasAdminToken();
}
export function adminLogout() {
  clearAdminToken();
  clearCurrentUser();
}

export function AdminGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = React.useState(isAdminUnlocked());
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  if (unlocked) return <>{children}</>;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password || busy) return;
    if (!apiConfigured()) {
      setError("Supabase não configurado. Preencha o arquivo .env (VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY).");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const user = await login(email.trim(), password);
      setCurrentUser(user);
      setUnlocked(true);
    } catch (err: any) {
      setError(err?.message || "Não foi possível entrar.");
    } finally {
      setBusy(false);
    }
  }

  const inputCls =
    "mb-2 w-full rounded-lg border px-3 py-2 text-sm outline-none " +
    (error ? "border-red-400" : "border-slate-300 focus:border-indigo-400");

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Icons.Lock size={16} />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-slate-800">Área administrativa</h1>
            <p className="text-xs text-slate-400">Entre com seu email e senha</p>
          </div>
        </div>
        <input
          type="email"
          autoFocus
          autoComplete="username"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          placeholder="Email"
          className={inputCls}
        />
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
          placeholder="Senha"
          className={inputCls}
        />
        {error && <p className="mb-2 text-xs text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={busy || !email.trim() || !password}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {busy && <Icons.Loader2 size={14} className="animate-spin" />}
          {busy ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}
