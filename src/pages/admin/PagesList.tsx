import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";
import { cn } from "@/lib/utils";
import { createPage, disablePage, enablePage, listPages, PageData } from "@/lib/pagesStore";
import { FIXED_PAGES, listFixedSettings, saveFixedSettings, PixelSettings } from "@/lib/fixedPages";
import { FB_STANDARD_EVENTS } from "@/components/FacebookPixel";
import { isSuperAdmin } from "@/lib/auth";

export default function PagesList() {
  const navigate = useNavigate();
  const [pages, setPages] = React.useState<PageData[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [creating, setCreating] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [name, setName] = React.useState("");
  // Configurações (Pixel) das páginas fixas + modal de edição.
  const [fixedSettings, setFixedSettings] = React.useState<Record<string, PixelSettings>>({});
  const [editingRoute, setEditingRoute] = React.useState<string | null>(null);
  const superAdmin = isSuperAdmin();

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      setPages(await listPages());
    } catch (e: any) {
      setError(e?.message || "Não foi possível carregar as páginas.");
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    refresh();
    listFixedSettings()
      .then(setFixedSettings)
      .catch(() => {});
  }, []);

  async function create() {
    if (saving) return;
    setSaving(true);
    try {
      const p = await createPage(name.trim() || "Nova página");
      navigate(`/admin/pages/${p.id}`);
    } catch (e: any) {
      setError(e?.message || "Não foi possível criar a página.");
      setSaving(false);
      setCreating(false);
    }
  }

  async function disable(id: string) {
    if (!confirm("Desabilitar esta página? Ela sairá do ar (público), mas fica salva e pode ser reativada.")) return;
    try {
      const saved = await disablePage(id);
      setPages((prev) => prev.map((p) => (p.id === id ? { ...p, disabled: saved.disabled } : p)));
    } catch (e: any) {
      setError(e?.message || "Não foi possível desabilitar.");
    }
  }

  async function enable(id: string) {
    try {
      const saved = await enablePage(id);
      setPages((prev) => prev.map((p) => (p.id === id ? { ...p, disabled: saved.disabled } : p)));
    } catch (e: any) {
      setError(e?.message || "Não foi possível reativar.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Minhas páginas</h1>
          <p className="mt-1 text-sm text-slate-500">Crie páginas de captura e pré-venda com blocos.</p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Icons.Plus size={16} /> Nova página
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-400">
          <Icons.Loader2 className="h-5 w-5 animate-spin" /> Carregando…
        </div>
      ) : pages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 py-16 text-center">
          <Icons.LayoutTemplate className="mx-auto mb-3 h-8 w-8 text-slate-300" />
          <p className="text-sm text-slate-500">Nenhuma página ainda. Crie a primeira!</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p) => (
            <div
              key={p.id}
              className={cn(
                "group flex flex-col rounded-xl border bg-white p-4 transition-shadow hover:shadow-md",
                p.disabled ? "border-slate-200 opacity-70" : "border-slate-200"
              )}
            >
              <div className="mb-3 flex items-start justify-between">
                <div className="min-w-0">
                  <Link to={`/admin/pages/${p.id}`} className="block truncate font-semibold text-slate-800 hover:text-indigo-600">
                    {p.name}
                  </Link>
                  <p className="truncate text-xs text-slate-400">/{p.slug}</p>
                </div>
                <span
                  className={cn(
                    "flex-none rounded-full px-2 py-0.5 text-[10px] font-medium",
                    p.disabled
                      ? "bg-red-100 text-red-600"
                      : p.status === "active"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                  )}
                >
                  {p.disabled ? "Desabilitada" : p.status === "active" ? "Publicada" : "Rascunho"}
                </span>
              </div>
              <div className="mt-auto flex items-center gap-2 pt-2 text-xs">
                <Link
                  to={`/admin/pages/${p.id}`}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-slate-600 hover:bg-slate-50"
                >
                  <Icons.Pencil size={13} /> Editar
                </Link>
                {/* Abrir a página pública — só quando publicada e não desabilitada. */}
                {p.status === "active" && !p.disabled && (
                  <a
                    href={`/${p.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-slate-600 hover:bg-slate-50"
                  >
                    <Icons.ExternalLink size={13} /> Abrir
                  </a>
                )}
                <Link
                  to={`/admin/leads?page=${p.id}`}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-slate-600 hover:bg-slate-50"
                >
                  <Icons.Users size={13} /> Leads
                  {(p.leadCount ?? 0) > 0 && (
                    <span className="ml-0.5 rounded-full bg-indigo-100 px-1.5 text-[10px] font-semibold text-indigo-700">
                      {p.leadCount}
                    </span>
                  )}
                </Link>
                {/* Desabilitar/reativar — só o super admin. */}
                {superAdmin &&
                  (p.disabled ? (
                    <button
                      onClick={() => enable(p.id)}
                      className="ml-auto inline-flex items-center gap-1 rounded-md p-1.5 text-emerald-500 hover:bg-emerald-50"
                      title="Reativar"
                    >
                      <Icons.RotateCcw size={14} />
                    </button>
                  ) : (
                    <button
                      onClick={() => disable(p.id)}
                      className="ml-auto inline-flex items-center rounded-md p-1.5 text-slate-300 hover:bg-red-50 hover:text-red-500"
                      title="Desabilitar"
                    >
                      <Icons.Ban size={14} />
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Páginas fixas (código) trazidas do projeto anterior. */}
      <div className="mt-12">
        <h2 className="text-lg font-bold text-slate-900">Páginas fixas</h2>
        <p className="mt-1 text-sm text-slate-500">
          Páginas já prontas do projeto. Não são editáveis pelo construtor, mas você pode abri-las e configurar o Pixel do
          Facebook.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FIXED_PAGES.map((fp) => {
            const px = fixedSettings[fp.route];
            return (
              <div key={fp.route} className="flex flex-col rounded-xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">{fp.name}</p>
                    <p className="truncate text-xs text-slate-400">/{fp.route}</p>
                  </div>
                  <span className="flex-none rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-medium text-sky-700">
                    Fixa
                  </span>
                </div>
                <p className="mb-3 line-clamp-2 text-xs text-slate-500">{fp.description}</p>
                {px?.pixelId ? (
                  <p className="mb-2 flex items-center gap-1 text-[11px] text-emerald-600">
                    <Icons.CheckCircle2 size={12} /> Pixel {px.pixelId} · {px.pixelEvent || "PageView"}
                  </p>
                ) : (
                  <p className="mb-2 text-[11px] text-slate-400">Pixel não configurado</p>
                )}
                <div className="mt-auto flex items-center gap-2 pt-1 text-xs">
                  <a
                    href={`/${fp.route}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-slate-600 hover:bg-slate-50"
                  >
                    <Icons.ExternalLink size={13} /> Abrir
                  </a>
                  <button
                    onClick={() => setEditingRoute(fp.route)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-slate-600 hover:bg-slate-50"
                  >
                    <Icons.Facebook size={13} /> Pixel
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {editingRoute && (
        <FixedPixelModal
          route={editingRoute}
          initial={fixedSettings[editingRoute]}
          onClose={() => setEditingRoute(null)}
          onSaved={(s) => {
            setFixedSettings((prev) => ({ ...prev, [editingRoute]: s }));
            setEditingRoute(null);
          }}
        />
      )}

      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={() => setCreating(false)}>
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-1 text-lg font-semibold text-slate-900">Nova página</h2>
            <p className="mb-4 text-sm text-slate-500">Dê um nome. Você poderá montar por chat ou manualmente.</p>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && create()}
              placeholder="Ex.: Captura curso de inglês"
              className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setCreating(false)} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
                Cancelar
              </button>
              <button
                onClick={create}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving && <Icons.Loader2 size={14} className="animate-spin" />}
                {saving ? "Criando…" : "Criar e abrir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FixedPixelModal({
  route,
  initial,
  onClose,
  onSaved,
}: {
  route: string;
  initial?: PixelSettings;
  onClose: () => void;
  onSaved: (s: PixelSettings) => void;
}) {
  const [pixelId, setPixelId] = React.useState(initial?.pixelId || "");
  const [pixelEvent, setPixelEvent] = React.useState(initial?.pixelEvent || "PageView");
  const [saving, setSaving] = React.useState(false);
  const [err, setErr] = React.useState("");
  const fp = FIXED_PAGES.find((f) => f.route === route);

  async function save() {
    if (saving) return;
    setSaving(true);
    setErr("");
    const s = { pixelId: pixelId.trim(), pixelEvent };
    try {
      await saveFixedSettings(route, s);
      onSaved(s);
    } catch (e: any) {
      setErr(e?.message || "Não foi possível salvar.");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-1 text-lg font-semibold text-slate-900">Pixel do Facebook</h2>
        <p className="mb-4 text-sm text-slate-500">{fp?.name} · /{route}</p>

        {err && <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{err}</div>}

        <label className="mb-1 block text-xs font-medium text-slate-600">ID do Pixel</label>
        <input
          autoFocus
          value={pixelId}
          onChange={(e) => setPixelId(e.target.value)}
          placeholder="Ex.: 123456789012345"
          className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
        />

        <label className="mb-1 block text-xs font-medium text-slate-600">Evento a disparar</label>
        <select
          value={pixelEvent}
          onChange={(e) => setPixelEvent(e.target.value)}
          disabled={!pixelId.trim()}
          className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400 disabled:opacity-50"
        >
          {FB_STANDARD_EVENTS.map((ev) => (
            <option key={ev} value={ev}>
              {ev}
              {ev === "PageView" ? " (padrão)" : ""}
            </option>
          ))}
        </select>

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
            Cancelar
          </button>
          <button
            onClick={save}
            disabled={saving}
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
