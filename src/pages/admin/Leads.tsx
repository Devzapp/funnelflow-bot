import * as React from "react";
import { useSearchParams } from "react-router-dom";
import * as Icons from "lucide-react";
import { cn } from "@/lib/utils";
import { listPages, PageData } from "@/lib/pagesStore";
import { deleteLead, Lead, leadsToCsv, listLeads } from "@/lib/leadsStore";

export default function Leads() {
  const [params, setParams] = useSearchParams();
  const pageFilter = params.get("page") || "";
  const [pages, setPages] = React.useState<PageData[]>([]);
  const [leads, setLeads] = React.useState<Lead[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const [ps, ls] = await Promise.all([listPages(), listLeads(pageFilter || undefined)]);
      setPages(ps);
      setLeads(ls);
    } catch (e: any) {
      setError(e?.message || "Não foi possível carregar os leads.");
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    refresh();
  }, [pageFilter]);

  function setFilter(id: string) {
    if (id) setParams({ page: id });
    else setParams({});
  }

  async function remove(id: string) {
    try {
      await deleteLead(id);
      await refresh();
    } catch (e: any) {
      setError(e?.message || "Não foi possível excluir o lead.");
    }
  }

  function exportCsv() {
    const csv = leadsToCsv(leads);
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
          <p className="mt-1 text-sm text-slate-500">
            {leads.length} {leads.length === 1 ? "contato capturado" : "contatos capturados"}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={pageFilter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
          >
            <option value="">Todas as páginas</option>
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            onClick={exportCsv}
            disabled={leads.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <Icons.Download size={15} /> Exportar CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-400">
          <Icons.Loader2 className="h-5 w-5 animate-spin" /> Carregando…
        </div>
      ) : leads.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 py-16 text-center">
          <Icons.Inbox className="mx-auto mb-3 h-8 w-8 text-slate-300" />
          <p className="text-sm text-slate-500">Nenhum lead ainda. Publique uma página com formulário para começar a captar.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-400">
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">E-mail</th>
                <th className="px-4 py-3 font-medium">Telefone</th>
                <th className="px-4 py-3 font-medium">Página</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l, i) => (
                <tr key={l.id} className={cn("border-b border-slate-100", i % 2 ? "bg-slate-50/40" : "")}>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                    {new Date(l.createdAt).toLocaleString("pt-BR")}
                  </td>
                  <td className="px-4 py-3 text-slate-800">{l.name || "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{l.email || "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{l.phone || "—"}</td>
                  <td className="px-4 py-3 text-slate-500">{l.pageName}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => remove(l.id)}
                      className="rounded p-1.5 text-slate-300 hover:bg-red-50 hover:text-red-500"
                      title="Excluir lead"
                    >
                      <Icons.Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
