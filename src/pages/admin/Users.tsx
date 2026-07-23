import * as React from "react";
import * as Icons from "lucide-react";
import { cn } from "@/lib/utils";
import { isSuperAdmin, getCurrentUser, AdminRole } from "@/lib/auth";
import { AdminUserRow, createUser, listUsers, setUserPassword, updateUser } from "@/lib/usersStore";

export default function Users() {
  const superAdmin = isSuperAdmin();
  const me = getCurrentUser();
  const [users, setUsers] = React.useState<AdminUserRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [creating, setCreating] = React.useState(false);
  const [pwFor, setPwFor] = React.useState<AdminUserRow | null>(null);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      setUsers(await listUsers());
    } catch (e: any) {
      setError(e?.message || "Não foi possível carregar os usuários.");
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    if (superAdmin) refresh();
    else setLoading(false);
  }, [superAdmin]);

  if (!superAdmin) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-16 text-center text-sm text-slate-500">
        <Icons.ShieldAlert className="mx-auto mb-3 h-8 w-8 text-slate-300" />
        Apenas o super admin pode gerenciar usuários.
      </div>
    );
  }

  async function toggleActive(u: AdminUserRow) {
    try {
      const saved = await updateUser(u.id, { active: !u.active });
      setUsers((prev) => prev.map((x) => (x.id === u.id ? saved : x)));
    } catch (e: any) {
      setError(e?.message || "Não foi possível atualizar.");
    }
  }

  async function changeRole(u: AdminUserRow, role: AdminRole) {
    try {
      const saved = await updateUser(u.id, { role });
      setUsers((prev) => prev.map((x) => (x.id === u.id ? saved : x)));
    } catch (e: any) {
      setError(e?.message || "Não foi possível atualizar o papel.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Usuários</h1>
          <p className="mt-1 text-sm text-slate-500">Quem pode acessar o painel e criar páginas.</p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Icons.UserPlus size={16} /> Novo usuário
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-400">
          <Icons.Loader2 className="h-5 w-5 animate-spin" /> Carregando…
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Usuário</th>
                <th className="px-4 py-3 font-medium">Papel</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isMe = me?.email === u.email;
                return (
                  <tr key={u.id} className={cn(!u.active && "opacity-60")}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">
                        {u.name || u.email}
                        {isMe && <span className="ml-2 text-[10px] text-slate-400">(você)</span>}
                      </div>
                      {u.name && <div className="text-xs text-slate-400">{u.email}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u, e.target.value as AdminRole)}
                        disabled={isMe}
                        className="rounded-md border border-slate-200 px-2 py-1 text-xs outline-none focus:border-indigo-400 disabled:opacity-60"
                      >
                        <option value="editor">Editor</option>
                        <option value="super_admin">Super admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-medium",
                          u.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                        )}
                      >
                        {u.active ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setPwFor(u)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                          title="Trocar senha"
                        >
                          <Icons.KeyRound size={13} /> Senha
                        </button>
                        <button
                          onClick={() => toggleActive(u)}
                          disabled={isMe}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs disabled:opacity-40",
                            u.active
                              ? "border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-500"
                              : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                          )}
                          title={u.active ? "Desativar" : "Reativar"}
                        >
                          {u.active ? <Icons.Ban size={13} /> : <Icons.RotateCcw size={13} />}
                          {u.active ? "Desativar" : "Reativar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {creating && (
        <CreateUserModal
          onClose={() => setCreating(false)}
          onCreated={(u) => {
            setUsers((prev) => [...prev, u]);
            setCreating(false);
          }}
        />
      )}

      {pwFor && (
        <PasswordModal
          user={pwFor}
          onClose={() => setPwFor(null)}
          onDone={() => setPwFor(null)}
        />
      )}
    </div>
  );
}

function CreateUserModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (u: AdminUserRow) => void;
}) {
  const [email, setEmail] = React.useState("");
  const [name, setName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<AdminRole>("editor");
  const [saving, setSaving] = React.useState(false);
  const [err, setErr] = React.useState("");

  async function save() {
    if (saving) return;
    setSaving(true);
    setErr("");
    try {
      const u = await createUser({ email: email.trim(), name: name.trim(), password, role });
      onCreated(u);
    } catch (e: any) {
      setErr(e?.message || "Não foi possível criar o usuário.");
      setSaving(false);
    }
  }

  const inputCls = "mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Novo usuário</h2>
        {err && <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{err}</div>}
        <input autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" className={inputCls} />
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome (opcional)" className={inputCls} />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Senha (mín. 6 caracteres)" type="password" className={inputCls} />
        <label className="mb-1 block text-xs font-medium text-slate-600">Papel</label>
        <select value={role} onChange={(e) => setRole(e.target.value as AdminRole)} className={inputCls}>
          <option value="editor">Editor — cria e edita páginas</option>
          <option value="super_admin">Super admin — tudo</option>
        </select>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button
            onClick={save}
            disabled={saving || !email.trim() || password.length < 6}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving && <Icons.Loader2 size={14} className="animate-spin" />}
            {saving ? "Criando…" : "Criar"}
          </button>
        </div>
      </div>
    </div>
  );
}

function PasswordModal({
  user,
  onClose,
  onDone,
}: {
  user: AdminUserRow;
  onClose: () => void;
  onDone: () => void;
}) {
  const [password, setPassword] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [err, setErr] = React.useState("");

  async function save() {
    if (saving) return;
    setSaving(true);
    setErr("");
    try {
      await setUserPassword(user.id, password);
      onDone();
    } catch (e: any) {
      setErr(e?.message || "Não foi possível trocar a senha.");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-1 text-lg font-semibold text-slate-900">Trocar senha</h2>
        <p className="mb-4 text-sm text-slate-500">{user.name || user.email}</p>
        {err && <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{err}</div>}
        <input
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Nova senha (mín. 6 caracteres)"
          type="password"
          className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
        />
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button
            onClick={save}
            disabled={saving || password.length < 6}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving && <Icons.Loader2 size={14} className="animate-spin" />}
            {saving ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}
