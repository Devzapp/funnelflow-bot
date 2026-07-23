import * as React from "react";
import { Link, useParams } from "react-router-dom";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import * as Icons from "lucide-react";
import { cn } from "@/lib/utils";
import { PageBlockPreview, PageView, type PageMeta } from "@/components/PageView";
import { HtmlPageView } from "@/components/HtmlPageView";
import { ChatBuilder } from "@/components/ChatBuilder";
import type { BuildResult } from "@/lib/anthropic";
import { FB_STANDARD_EVENTS } from "@/components/FacebookPixel";
import { BLOCK_DEFS, PALETTE, newBlock, type Block, type BlockType, type Field } from "@/lib/blocks";
import { getPage, savePage, PageData } from "@/lib/pagesStore";
import { newSection, sectionsToHtml, moveSection, type Section } from "@/lib/sections";

export default function PageDesigner() {
  const { id } = useParams<{ id: string }>();
  const [page, setPage] = React.useState<PageData | null>(null);
  const [notFound, setNotFound] = React.useState(false);
  const [selected, setSelected] = React.useState<string | null>(null);
  const [selSection, setSelSection] = React.useState<string | null>(null);
  const [device, setDevice] = React.useState<"desktop" | "mobile">("mobile");
  const [panel, setPanel] = React.useState<"config" | "chat">("config");
  const [previewing, setPreviewing] = React.useState(false);
  const [winW, setWinW] = React.useState(() => (typeof window !== "undefined" ? window.innerWidth : 1280));
  const [saveState, setSaveState] = React.useState<"idle" | "saving" | "saved">("idle");

  React.useEffect(() => {
    const onResize = () => setWinW(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const dirty = React.useRef(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  React.useEffect(() => {
    if (!id) return;
    let alive = true;
    getPage(id)
      .then((p) => {
        if (!alive) return;
        if (!p) setNotFound(true);
        else {
          setPage(p);
          // Páginas HTML/seções (fiéis a uma imagem) costumam ser largas -> desktop.
          if (p.mode === "html" || p.mode === "sections") setDevice("desktop");
        }
      })
      .catch(() => alive && setNotFound(true));
    return () => {
      alive = false;
    };
  }, [id]);

  // autosave (debounce 700ms)
  React.useEffect(() => {
    if (!page || !dirty.current) return;
    setSaveState("saving");
    const t = setTimeout(async () => {
      try {
        const saved = await savePage(page);
        dirty.current = false;
        setSaveState("saved");
        // O servidor normaliza o slug (único). Sincroniza sem marcar como sujo.
        if (saved.slug !== page.slug) {
          setPage((prev) => (prev && prev.id === saved.id ? { ...prev, slug: saved.slug } : prev));
        }
      } catch {
        setSaveState("idle");
      }
    }, 700);
    return () => clearTimeout(t);
  }, [page]);

  function mark() {
    dirty.current = true;
  }

  function update(patch: Partial<PageData>) {
    setPage((prev) => (prev ? { ...prev, ...patch } : prev));
    mark();
  }

  function addBlock(type: BlockType) {
    setPage((prev) => {
      if (!prev) return prev;
      const b = newBlock(type, prev.blocks.length);
      setSelected(b.id);
      return { ...prev, blocks: [...prev.blocks, b] };
    });
    mark();
  }

  function updateBlock(blockId: string, patch: Partial<Block>) {
    setPage((prev) =>
      prev ? { ...prev, blocks: prev.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)) } : prev
    );
    mark();
  }

  function removeBlock(blockId: string) {
    setPage((prev) => (prev ? { ...prev, blocks: prev.blocks.filter((b) => b.id !== blockId) } : prev));
    if (selected === blockId) setSelected(null);
    mark();
  }

  // ─── Seções ────────────────────────────────────────────────────────────────
  function mutateSections(fn: (s: Section[]) => Section[]) {
    setPage((prev) => (prev ? { ...prev, sections: fn(prev.sections || []) } : prev));
    mark();
  }
  function addSection() {
    const s = newSection(
      "Nova seção",
      `<section id="${newSection().id}" style="padding:48px 20px;background:#ffffff">
  <div style="max-width:1080px;margin:0 auto;text-align:center">
    <h2 style="font-size:clamp(1.5rem,4vw,2.25rem);margin:0 0 12px">Nova seção</h2>
    <p style="color:#555;margin:0">Edite o HTML desta seção no painel à direita.</p>
  </div>
</section>`
    );
    mutateSections((list) => [...list, s]);
    setSelSection(s.id);
  }
  function removeSection(id: string) {
    mutateSections((list) => list.filter((x) => x.id !== id));
    if (selSection === id) setSelSection(null);
  }
  function duplicateSection(id: string) {
    mutateSections((list) => {
      const i = list.findIndex((x) => x.id === id);
      if (i < 0) return list;
      const copy = { ...list[i], id: newSection().id, name: `${list[i].name} (cópia)` };
      const next = list.slice();
      next.splice(i + 1, 0, copy);
      return next;
    });
  }
  function moveSectionBy(id: string, dir: -1 | 1) {
    mutateSections((list) => {
      const i = list.findIndex((x) => x.id === id);
      return moveSection(list, i, i + dir);
    });
  }
  function patchSection(id: string, patch: Partial<Section>) {
    mutateSections((list) => list.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  function applyFromChat(result: BuildResult) {
    setPage((prev) => {
      if (!prev) return prev;
      if (result.mode === "html") {
        setDevice("desktop");
        return { ...prev, mode: "html", html: result.html ?? "" };
      }
      if (result.mode === "sections") {
        setDevice("desktop");
        return { ...prev, mode: "sections", sections: result.sections ?? prev.sections ?? [] };
      }
      return { ...prev, mode: "blocks", blocks: result.blocks ?? prev.blocks };
    });
    setSelected(null);
    setSelSection(null);
    mark();
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (over && active.id !== over.id) {
      setPage((prev) => {
        if (!prev) return prev;
        const oldIdx = prev.blocks.findIndex((b) => b.id === active.id);
        const newIdx = prev.blocks.findIndex((b) => b.id === over.id);
        return { ...prev, blocks: arrayMove(prev.blocks, oldIdx, newIdx) };
      });
      mark();
    }
  }

  if (notFound)
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-slate-100 text-slate-500">
        <p>Página não encontrada.</p>
        <Link to="/admin/pages" className="text-sm text-indigo-600 hover:underline">
          ← Voltar para minhas páginas
        </Link>
      </div>
    );

  if (!page)
    return (
      <div className="flex h-screen items-center justify-center bg-slate-100">
        <Icons.Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );

  const selectedBlock = page.blocks.find((b) => b.id === selected) || null;
  const selectedSection = (page.sections || []).find((s) => s.id === selSection) || null;
  const meta: PageMeta = {
    title: page.title,
    primaryColor: page.primaryColor,
    backgroundColor: page.backgroundColor,
    fontFamily: page.fontFamily,
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-100">
      {/* Topbar */}
      <header className="flex h-14 flex-none items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/pages" className="text-slate-400 hover:text-slate-600">
            <Icons.ArrowLeft size={18} />
          </Link>
          <input
            value={page.name}
            onChange={(e) => update({ name: e.target.value })}
            className="rounded px-1 text-sm font-semibold text-slate-800 outline-none hover:bg-slate-100 focus:bg-slate-100"
          />
          <span className="text-xs text-slate-400">
            {saveState === "saving" ? "Salvando…" : saveState === "saved" ? "✓ Salvo" : ""}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 p-0.5">
            <button
              onClick={() => setDevice("desktop")}
              className={cn("rounded px-2 py-1", device === "desktop" ? "bg-slate-100 text-indigo-700" : "text-slate-400")}
              title="Desktop"
            >
              <Icons.Monitor size={16} />
            </button>
            <button
              onClick={() => setDevice("mobile")}
              className={cn("rounded px-2 py-1", device === "mobile" ? "bg-slate-100 text-indigo-700" : "text-slate-400")}
              title="Mobile"
            >
              <Icons.Smartphone size={16} />
            </button>
          </div>
          <Link
            to={`/admin/leads?page=${page.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <Icons.Users size={14} /> Leads
          </Link>
          <button
            onClick={() => setPreviewing(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <Icons.Eye size={14} /> Pré-visualizar
          </button>
          <button
            onClick={() => update({ status: page.status === "active" ? "draft" : "active" })}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-medium",
              page.status === "active"
                ? "border border-slate-200 text-slate-600 hover:bg-slate-50"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            )}
          >
            {page.status === "active" ? "Despublicar" : "Publicar"}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Esquerda: paleta (só no modo blocos) */}
        <aside className="w-56 flex-none overflow-y-auto border-r border-slate-200 bg-white p-3">
          {page.mode === "html" ? (
            <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 text-xs leading-relaxed text-slate-600">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-indigo-700">
                <Icons.Code2 size={13} /> Página em HTML
              </div>
              Esta página foi gerada fiel a uma imagem. Edite pelo <b>Chat</b> (ex.: “deixe o botão verde”, “troque o título”).
            </div>
          ) : page.mode === "sections" ? (
            <SectionsPanel
              sections={page.sections || []}
              selected={selSection}
              onSelect={(sid) => {
                setSelSection(sid);
                setPanel("config");
              }}
              onAdd={addSection}
              onRemove={removeSection}
              onDuplicate={duplicateSection}
              onMove={moveSectionBy}
              onToggleHide={(sid) => {
                const s = (page.sections || []).find((x) => x.id === sid);
                patchSection(sid, { hidden: !s?.hidden });
              }}
            />
          ) : (
            <>
              <h3 className="mb-2 px-1 text-xs font-semibold uppercase text-slate-400">Blocos</h3>
              <div className="grid grid-cols-2 gap-2">
                {PALETTE.map((type) => {
                  const def = BLOCK_DEFS[type];
                  const Icon = (Icons as any)[def.icon] || Icons.Square;
                  return (
                    <button
                      key={type}
                      onClick={() => addBlock(type)}
                      className="flex flex-col items-center gap-1 rounded-lg border border-slate-200 p-3 text-center text-[11px] text-slate-600 transition-colors hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Icon size={18} />
                      {def.label}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </aside>

        {/* Centro: canvas */}
        <main className="flex-1 overflow-y-auto p-6">
          {page.mode === "html" || page.mode === "sections" ? (
            <div
              className="mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              style={{ maxWidth: device === "desktop" ? undefined : 400 }}
            >
              {(() => {
                // Mesma largura lógica do preview (winW no desktop, 390 no mobile),
                // escalada para caber no canvas. Assim canvas e preview batem.
                const doc = page.mode === "sections" ? sectionsToHtml(page.sections) : page.html || "";
                return doc ? (
                  <DeviceFrameHtml html={doc} logicalWidth={device === "desktop" ? winW : 390} />
                ) : (
                  <div className="p-16 text-center text-sm text-slate-400">
                    {page.mode === "sections" ? "Adicione uma seção ou use o chat." : "Use o chat para gerar o HTML."}
                  </div>
                );
              })()}
            </div>
          ) : (
            <div
              className="mx-auto overflow-hidden rounded-2xl border border-slate-200 shadow-sm transition-all"
              style={{ maxWidth: device === "desktop" ? 640 : 400, background: page.backgroundColor || "#fff" }}
            >
              {page.blocks.length === 0 ? (
                <div className="p-16 text-center text-sm text-slate-400">
                  Clique num bloco à esquerda ou use o chat para começar.
                </div>
              ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                  <SortableContext items={page.blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-1 p-4">
                      {page.blocks.map((b) => (
                        <SortableBlock
                          key={b.id}
                          block={b}
                          page={meta}
                          selected={selected === b.id}
                          onSelect={() => {
                            setSelected(b.id);
                            setPanel("config");
                          }}
                          onToggle={() => updateBlock(b.id, { isActive: !b.isActive })}
                          onRemove={() => removeBlock(b.id)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          )}
        </main>

        {/* Direita: alterna entre Config e Chat */}
        <aside className="flex w-80 flex-none flex-col border-l border-slate-200 bg-white">
          <div className="flex flex-none border-b border-slate-200">
            <button
              onClick={() => setPanel("config")}
              className={cn(
                "flex-1 px-3 py-2.5 text-sm font-medium",
                panel === "config" ? "border-b-2 border-indigo-600 text-indigo-700" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Ajustes
            </button>
            <button
              onClick={() => setPanel("chat")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-medium",
                panel === "chat" ? "border-b-2 border-indigo-600 text-indigo-700" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Icons.Sparkles size={14} /> Chat
            </button>
          </div>

          <div className="flex-1 overflow-hidden">
            {panel === "chat" ? (
              <ChatBuilder
                page={{ mode: page.mode, blocks: page.blocks, html: page.html, sections: page.sections }}
                pageId={page.id}
                onApply={applyFromChat}
                onPreview={(secs) => {
                  // Render AO VIVO durante a geração: atualiza o canvas sem
                  // marcar como sujo (o applyFromChat final é quem salva).
                  setDevice("desktop");
                  setPage((prev) => (prev ? { ...prev, mode: "sections", sections: secs } : prev));
                }}
              />
            ) : (
              <div className="h-full overflow-y-auto p-4">
                {page.mode === "sections" && selectedSection ? (
                  <SectionEditor
                    section={selectedSection}
                    onChange={(patch) => patchSection(selectedSection.id, patch)}
                    onClose={() => setSelSection(null)}
                  />
                ) : selectedBlock ? (
                  <BlockConfig
                    block={selectedBlock}
                    onChange={(patch) => updateBlock(selectedBlock.id, patch)}
                    onDeselect={() => setSelected(null)}
                  />
                ) : (
                  <PageConfig page={page} onChange={update} />
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Pré-visualização: mostra o estado ATUAL do editor (não depende de salvar,
          servidor, token ou aba nova). */}
      {previewing && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-900/80">
          <div className="flex h-12 flex-none items-center justify-between border-b border-slate-200 bg-white px-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <Icons.Eye size={15} /> Pré-visualização
              <span className="hidden text-xs font-normal text-slate-400 sm:inline">
                — {page.status === "active" ? "publicada" : "rascunho"} · leads não são salvos aqui
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex rounded-lg border border-slate-200 p-0.5">
                <button
                  onClick={() => setDevice("desktop")}
                  className={cn("rounded px-2 py-1", device === "desktop" ? "bg-slate-100 text-indigo-700" : "text-slate-400")}
                  title="Desktop"
                >
                  <Icons.Monitor size={16} />
                </button>
                <button
                  onClick={() => setDevice("mobile")}
                  className={cn("rounded px-2 py-1", device === "mobile" ? "bg-slate-100 text-indigo-700" : "text-slate-400")}
                  title="Mobile"
                >
                  <Icons.Smartphone size={16} />
                </button>
              </div>
              {page.status === "active" && (
                <a
                  href={`/${page.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 sm:inline-flex"
                >
                  <Icons.ExternalLink size={13} /> Abrir /{page.slug}
                </a>
              )}
              <button
                onClick={() => setPreviewing(false)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700"
              >
                <Icons.X size={15} /> Fechar
              </button>
            </div>
          </div>
          <div
            className={cn(
              "flex-1 overflow-auto bg-slate-100",
              // Desktop + HTML/seções ocupa a largura toda do navegador (sem moldura/padding).
              (page.mode === "html" || page.mode === "sections") && device === "desktop" ? "" : "p-4 sm:p-8"
            )}
          >
            {page.mode === "html" || page.mode === "sections" ? (
              <div className={device === "desktop" ? "min-h-full bg-white" : "mx-auto bg-white shadow-lg"} style={device === "desktop" ? undefined : { maxWidth: 390 }}>
                {(() => {
                  const doc = page.mode === "sections" ? sectionsToHtml(page.sections) : page.html || "";
                  return doc ? (
                    <DeviceFrameHtml
                      html={doc}
                      logicalWidth={device === "desktop" ? winW : 390}
                      interactive
                      onSubmit={() => {}}
                    />
                  ) : (
                    <div className="p-16 text-center text-sm text-slate-400">Nada para pré-visualizar ainda.</div>
                  );
                })()}
              </div>
            ) : (
              <div
                className="mx-auto overflow-hidden rounded-xl shadow-lg"
                style={{ maxWidth: device === "desktop" ? 640 : 400, background: page.backgroundColor || "#fff" }}
              >
                {page.blocks.length ? (
                  <PageView page={meta} blocks={page.blocks} device={device} interactive onSubmit={() => {}} />
                ) : (
                  <div className="p-16 text-center text-sm text-slate-400">Nada para pré-visualizar ainda.</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Renderiza a página HTML numa LARGURA LÓGICA fixa (a mesma no canvas e no
// preview) e usa zoom para caber no espaço disponível. Assim os breakpoints
// (@media) são avaliados na mesma largura nos dois lugares -> layout idêntico.
function DeviceFrameHtml({
  html,
  logicalWidth,
  interactive = false,
  onSubmit,
}: {
  html: string;
  logicalWidth: number;
  interactive?: boolean;
  onSubmit?: (lead: any) => void | Promise<void>;
}) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(1);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const update = () => setScale(Math.min(1, host.clientWidth / logicalWidth));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(host);
    return () => ro.disconnect();
  }, [logicalWidth]);

  return (
    <div ref={hostRef} className="flex w-full justify-center">
      <div style={{ width: logicalWidth, zoom: scale } as React.CSSProperties}>
        <HtmlPageView html={html} interactive={interactive} onSubmit={onSubmit} />
      </div>
    </div>
  );
}

// Menu esquerdo no modo Seções: lista de seções com reordenar/ocultar/duplicar/
// remover e seleção para editar (à direita).
function SectionsPanel({
  sections,
  selected,
  onSelect,
  onAdd,
  onRemove,
  onDuplicate,
  onMove,
  onToggleHide,
}: {
  sections: Section[];
  selected: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onDuplicate: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
  onToggleHide: (id: string) => void;
}) {
  const iconBtn = "rounded p-1 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div>
      <div className="mb-2 flex items-center justify-between px-1">
        <h3 className="text-xs font-semibold uppercase text-slate-400">Seções</h3>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-50"
        >
          <Icons.Plus size={12} /> Add
        </button>
      </div>
      {sections.length === 0 ? (
        <p className="px-1 text-xs leading-relaxed text-slate-400">
          Nenhuma seção ainda. Gere pelo <b>Chat</b> (anexe uma imagem) ou clique em <b>Add</b>.
        </p>
      ) : (
        <div className="space-y-1.5">
          {sections.map((s, i) => (
            <div
              key={s.id}
              className={cn(
                "rounded-lg border p-2",
                selected === s.id ? "border-indigo-400 bg-indigo-50/60" : "border-slate-200",
                s.hidden && "opacity-60"
              )}
            >
              <button
                onClick={() => onSelect(s.id)}
                className="mb-1 block w-full truncate text-left text-xs font-medium text-slate-700 hover:text-indigo-600"
                title={s.name}
              >
                {i + 1}. {s.name || "Seção"}
              </button>
              <div className="flex items-center gap-0.5 text-slate-400">
                <button className={iconBtn} title="Subir" onClick={() => onMove(s.id, -1)} disabled={i === 0}>
                  <Icons.ChevronUp size={13} />
                </button>
                <button className={iconBtn} title="Descer" onClick={() => onMove(s.id, 1)} disabled={i === sections.length - 1}>
                  <Icons.ChevronDown size={13} />
                </button>
                <button className={iconBtn} title={s.hidden ? "Mostrar" : "Ocultar"} onClick={() => onToggleHide(s.id)}>
                  {s.hidden ? <Icons.EyeOff size={13} /> : <Icons.Eye size={13} />}
                </button>
                <button className={iconBtn} title="Duplicar" onClick={() => onDuplicate(s.id)}>
                  <Icons.Copy size={13} />
                </button>
                <button
                  className={cn(iconBtn, "ml-auto hover:text-red-500")}
                  title="Remover"
                  onClick={() => onRemove(s.id)}
                >
                  <Icons.Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Editor de uma seção (painel direito): nome + HTML. Ajustes maiores pelo Chat.
function SectionEditor({
  section,
  onChange,
  onClose,
}: {
  section: Section;
  onChange: (patch: Partial<Section>) => void;
  onClose: () => void;
}) {
  return (
    <div>
      <button onClick={onClose} className="mb-3 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700">
        <Icons.ChevronLeft size={14} /> Voltar
      </button>
      <label className="mb-1 block text-xs font-medium text-slate-600">Nome da seção</label>
      <input
        value={section.name}
        onChange={(e) => onChange({ name: e.target.value })}
        className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
      />
      <label className="mb-1 block text-xs font-medium text-slate-600">HTML da seção</label>
      <textarea
        value={section.html}
        onChange={(e) => onChange({ html: e.target.value })}
        spellCheck={false}
        rows={18}
        className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 font-mono text-[11px] leading-relaxed outline-none focus:border-indigo-400"
      />
      <p className="mt-1 text-[11px] text-slate-400">
        Mantenha o CSS escopado ao <code>id</code> da seção. Para mudanças maiores, peça no Chat.
      </p>
    </div>
  );
}

function SortableBlock({
  block,
  page,
  selected,
  onSelect,
  onToggle,
  onRemove,
}: {
  block: Block;
  page: PageMeta;
  selected: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={cn(
        "group relative cursor-pointer rounded-lg border-2 p-2 transition-colors",
        selected ? "border-indigo-500" : "border-transparent hover:border-indigo-200",
        !block.isActive && "opacity-40"
      )}
    >
      <div className="pointer-events-none">
        <PageBlockPreview block={block} page={page} />
      </div>
      <div className="absolute -top-3 right-2 z-10 hidden items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1 py-0.5 shadow-sm group-hover:flex">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab p-1 text-slate-400 hover:text-slate-600"
          title="Arrastar"
          onClick={(e) => e.stopPropagation()}
        >
          <Icons.GripVertical size={14} />
        </button>
        <button
          className="p-1 text-slate-400 hover:text-slate-600"
          title={block.isActive ? "Ocultar" : "Mostrar"}
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
        >
          {block.isActive ? <Icons.Eye size={14} /> : <Icons.EyeOff size={14} />}
        </button>
        <button
          className="p-1 text-red-400 hover:text-red-600"
          title="Remover"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
        >
          <Icons.Trash2 size={14} />
        </button>
      </div>
      <span className="absolute -top-2.5 left-2 hidden rounded bg-indigo-600 px-1.5 text-[10px] font-medium text-white group-hover:block">
        {BLOCK_DEFS[block.type].label}
      </span>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1 block text-xs font-medium text-slate-600">{children}</label>;
}

const inputCls = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400";

function BlockConfig({
  block,
  onChange,
  onDeselect,
}: {
  block: Block;
  onChange: (patch: Partial<Block>) => void;
  onDeselect: () => void;
}) {
  const def = BLOCK_DEFS[block.type];

  function setField(f: Field, value: any) {
    if (f.scope === "content") onChange({ contentJson: { ...block.contentJson, [f.key]: value } });
    else onChange({ styleJson: { ...block.styleJson, [f.key]: value } });
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">{def.label}</h3>
        <button onClick={onDeselect} className="text-xs text-slate-400 hover:text-slate-600">
          Página ↗
        </button>
      </div>
      <div className="space-y-3">
        {def.fields.map((f) => {
          const raw = f.scope === "content" ? block.contentJson[f.key] : block.styleJson[f.key];
          return (
            <div key={f.key}>
              <Label>{f.label}</Label>
              {f.type === "textarea" && (
                <textarea
                  rows={3}
                  value={raw ?? ""}
                  onChange={(e) => setField(f, e.target.value)}
                  placeholder={f.placeholder}
                  className={inputCls + " resize-none"}
                />
              )}
              {f.type === "text" && (
                <input value={raw ?? ""} onChange={(e) => setField(f, e.target.value)} placeholder={f.placeholder} className={inputCls} />
              )}
              {f.type === "number" && (
                <input type="number" value={raw ?? ""} onChange={(e) => setField(f, Number(e.target.value))} className={inputCls} />
              )}
              {f.type === "color" && (
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={raw || "#000000"}
                    onChange={(e) => setField(f, e.target.value)}
                    className="h-9 w-12 rounded border border-slate-300"
                  />
                  <input value={raw ?? ""} onChange={(e) => setField(f, e.target.value)} className={inputCls} />
                </div>
              )}
              {f.type === "select" && (
                <select value={raw ?? ""} onChange={(e) => setField(f, e.target.value)} className={inputCls}>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              )}
              {f.type === "boolean" && (
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input type="checkbox" checked={!!raw} onChange={(e) => setField(f, e.target.checked)} /> Sim
                </label>
              )}
              {f.type === "list" && (
                <textarea
                  rows={4}
                  value={Array.isArray(raw) ? raw.map((x: any) => (typeof x === "object" ? `${x.q} | ${x.a}` : x)).join("\n") : ""}
                  onChange={(e) => setField(f, e.target.value.split("\n").filter(Boolean))}
                  placeholder="Um item por linha"
                  className={inputCls + " resize-none"}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PageConfig({ page, onChange }: { page: PageData; onChange: (patch: Partial<PageData>) => void }) {
  return (
    <div>
      <h3 className="mb-4 text-sm font-semibold text-slate-800">Configurações da página</h3>
      <div className="space-y-3">
        <div>
          <Label>Nome interno</Label>
          <input value={page.name} onChange={(e) => onChange({ name: e.target.value })} className={inputCls} />
        </div>
        <div>
          <Label>Slug (URL)</Label>
          <input value={page.slug} onChange={(e) => onChange({ slug: e.target.value })} className={inputCls} />
        </div>
        <div>
          <Label>Título (SEO)</Label>
          <input value={page.title ?? ""} onChange={(e) => onChange({ title: e.target.value })} className={inputCls} />
        </div>
        <div>
          <Label>Cor principal</Label>
          <div className="flex gap-2">
            <input
              type="color"
              value={page.primaryColor || "#4f46e5"}
              onChange={(e) => onChange({ primaryColor: e.target.value })}
              className="h-9 w-12 rounded border border-slate-300"
            />
            <input value={page.primaryColor ?? ""} onChange={(e) => onChange({ primaryColor: e.target.value })} className={inputCls} />
          </div>
        </div>
        <div>
          <Label>Cor de fundo</Label>
          <div className="flex gap-2">
            <input
              type="color"
              value={page.backgroundColor || "#ffffff"}
              onChange={(e) => onChange({ backgroundColor: e.target.value })}
              className="h-9 w-12 rounded border border-slate-300"
            />
            <input
              value={page.backgroundColor ?? ""}
              onChange={(e) => onChange({ backgroundColor: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <Label>Fonte</Label>
          <select value={page.fontFamily || "Inter"} onChange={(e) => onChange({ fontFamily: e.target.value })} className={inputCls}>
            <option value="Inter">Inter</option>
            <option value="system-ui">System</option>
            <option value="Georgia">Georgia</option>
            <option value="'Courier New'">Monospace</option>
          </select>
        </div>
        <div className="mt-2 border-t border-slate-100 pt-3">
          <Label>Facebook Pixel — ID</Label>
          <input
            value={page.pixelId ?? ""}
            onChange={(e) => onChange({ pixelId: e.target.value })}
            placeholder="Ex.: 123456789012345"
            className={inputCls}
          />
          <p className="mt-1 text-[11px] text-slate-400">Deixe em branco para não usar o Pixel nesta página.</p>
        </div>
        <div>
          <Label>Evento a disparar</Label>
          <select
            value={page.pixelEvent || "PageView"}
            onChange={(e) => onChange({ pixelEvent: e.target.value })}
            className={inputCls}
            disabled={!page.pixelId}
          >
            {FB_STANDARD_EVENTS.map((ev) => (
              <option key={ev} value={ev}>
                {ev}
                {ev === "PageView" ? " (padrão)" : ""}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-400">
            O PageView sempre dispara ao abrir. Escolha um evento adicional (Lead, Purchase, etc.) se quiser.
          </p>
        </div>

        <div className="mt-2 border-t border-slate-100 pt-3">
          <Label>SEO — título</Label>
          <input
            value={page.seoTitle ?? ""}
            onChange={(e) => onChange({ seoTitle: e.target.value })}
            placeholder={page.title || page.name}
            className={inputCls}
          />
          <p className="mt-1 text-[11px] text-slate-400">Aparece na aba do navegador e no Google. Vazio = usa o título da página.</p>
        </div>
        <div>
          <Label>SEO — descrição</Label>
          <textarea
            value={page.seoDescription ?? ""}
            onChange={(e) => onChange({ seoDescription: e.target.value })}
            placeholder="Resumo de 1–2 frases que aparece no Google e no compartilhamento."
            rows={2}
            className={inputCls + " resize-none"}
          />
        </div>
        <div>
          <Label>SEO — imagem de compartilhamento (OG)</Label>
          <input
            value={page.ogImage ?? ""}
            onChange={(e) => onChange({ ogImage: e.target.value })}
            placeholder="https://…/imagem.jpg"
            className={inputCls}
          />
          <p className="mt-1 text-[11px] text-slate-400">URL da imagem exibida ao compartilhar o link (1200×630 recomendado).</p>
        </div>

        <p className="pt-2 text-xs text-slate-400">
          Clique num bloco no canvas para editá-lo. As alterações salvam automaticamente.
        </p>
      </div>
    </div>
  );
}
