import * as React from "react";
import * as Icons from "lucide-react";
import { AssetSpec, buildWithChat, BuildResult, ChatMessage, PageContext, RefImage, previewSections } from "@/lib/anthropic";
import { uploadPageAsset } from "@/lib/api";
import type { Section } from "@/lib/sections";

type UiMessage = ChatMessage & { error?: boolean; image?: string };

// Placeholder cinza para assets que não puderam ser recortados/enviados.
const GRAY_PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='80'><rect width='100%' height='100%' fill='#e5e7eb'/></svg>"
  );

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    el.src = src;
  });
}

// Recorta uma região normalizada [x,y,w,h] (0..1) e devolve base64 JPEG (sem prefixo).
function cropToBase64(img: HTMLImageElement, box: [number, number, number, number]): string {
  const [nx, ny, nw, nh] = box;
  const sx = Math.round(nx * img.width);
  const sy = Math.round(ny * img.height);
  const sw = Math.max(1, Math.round(nw * img.width));
  const sh = Math.max(1, Math.round(nh * img.height));
  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  return canvas.toDataURL("image/jpeg", 0.92).split(",")[1];
}

// Recorta cada asset da referência UMA vez, sobe pro Storage e devolve o mapa
// { id: url }. Se um recorte falhar, mapeia para o placeholder cinza.
async function resolveAssets(
  assets: AssetSpec[],
  srcDataUrl: string,
  pageId: string
): Promise<Record<string, string>> {
  const map: Record<string, string> = {};
  try {
    const img = await loadImage(srcDataUrl);
    for (const a of assets) {
      try {
        const b64 = cropToBase64(img, a.box);
        map[a.id] = await uploadPageAsset(pageId, a.id, b64, "image/jpeg");
      } catch {
        map[a.id] = GRAY_PLACEHOLDER;
      }
    }
  } catch {
    /* imagem ilegível: cai no cleanup abaixo */
  }
  return map;
}

// Substitui asset:ID pelas URLs; qualquer asset:xxx restante vira placeholder.
function substituteAssets(html: string, map: Record<string, string>): string {
  let out = html;
  for (const [id, url] of Object.entries(map)) out = out.split(`asset:${id}`).join(url);
  return out.replace(/asset:[a-zA-Z0-9_-]+/g, GRAY_PLACEHOLDER);
}

// Recorta cada asset da referência, sobe para o Storage e substitui asset:ID pela URL.
async function applyAssets(html: string, assets: AssetSpec[], srcDataUrl: string, pageId: string): Promise<string> {
  const map = await resolveAssets(assets, srcDataUrl, pageId);
  return substituteAssets(html, map);
}

const SUGGESTIONS = [
  "Crie uma pré-venda para um curso de marketing digital",
  "Página de captura de WhatsApp para uma clínica odontológica",
  "Deixe o fundo escuro e a cor principal verde",
  "Adicione um contador de 10 minutos e 3 depoimentos",
];

// Redimensiona a imagem (maior lado <= 1568px, recomendação do Claude) e
// reencoda como JPEG para diminuir o payload. Devolve base64 + preview.
async function fileToRefImage(file: File): Promise<{ ref: RefImage; preview: string }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const maxSide = 1568;
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff"; // achata transparência (PNG) em branco
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    return { ref: { mediaType: "image/jpeg", data: dataUrl.split(",")[1] }, preview: dataUrl };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ChatBuilder({
  page,
  pageId,
  onApply,
  onPreview,
}: {
  page: PageContext;
  pageId: string;
  onApply: (result: BuildResult) => void;
  onPreview?: (sections: Section[]) => void;
}) {
  const [messages, setMessages] = React.useState<UiMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [progress, setProgress] = React.useState("");
  const [image, setImage] = React.useState<{ ref: RefImage; preview: string } | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  // Mantemos o estado atual da página numa ref para a IA sempre ver a última versão.
  const pageRef = React.useRef(page);
  pageRef.current = page;

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function pickImage(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    try {
      setImage(await fileToRefImage(file));
    } catch (e: any) {
      setMessages((prev) => [...prev, { role: "assistant", content: e?.message || "Falha ao carregar a imagem.", error: true }]);
    }
  }

  async function send(text: string) {
    const trimmed = text.trim();
    const img = image;
    if ((!trimmed && !img) || busy) return;

    const promptText = trimmed || "Recrie esta página a partir da imagem de referência.";
    const history: ChatMessage[] = [
      ...messages.map((m) => ({ role: m.role, content: m.content })),
      { role: "user", content: promptText },
    ];
    setMessages((prev) => [...prev, { role: "user", content: promptText, image: img?.preview }]);
    setInput("");
    setImage(null);
    setBusy(true);
    setProgress("");
    let lastCount = 0;
    try {
      const result = await buildWithChat(history, pageRef.current, img?.ref, (soFar) => {
        // Progresso ao vivo: conta seções já geradas (ou blocos no JSON).
        const secs = (soFar.match(/<!--#section:/g) || []).length;
        setProgress(secs ? `${secs} seç${secs > 1 ? "ões" : "ão"}` : `${Math.round(soFar.length / 1000)} KB`);
        // Render AO VIVO: quando surge uma nova seção, atualiza o canvas.
        if (onPreview && secs > lastCount) {
          lastCount = secs;
          onPreview(previewSections(soFar));
        }
      });
      let finalResult = result;
      // Se a IA pediu recortes da referência, extrai/sobe e injeta as URLs.
      if (result.assets && result.assets.length && img) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: `Aplicando ${result.assets!.length} imagem(ns) da referência…` },
        ]);
        if (result.mode === "html" && result.html) {
          finalResult = { ...result, html: await applyAssets(result.html, result.assets, img.preview, pageId) };
        } else if (result.mode === "sections" && result.sections) {
          const map = await resolveAssets(result.assets, img.preview, pageId);
          finalResult = {
            ...result,
            sections: result.sections.map((s) => ({ ...s, html: substituteAssets(s.html, map) })),
          };
        }
      }
      setMessages((prev) => [...prev, { role: "assistant", content: finalResult.reply }]);
      if (finalResult.mode) onApply(finalResult);
    } catch (e: any) {
      setMessages((prev) => [...prev, { role: "assistant", content: e?.message || "Algo deu errado.", error: true }]);
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-800">
        <Icons.Sparkles size={15} className="text-indigo-500" /> Construtor por chat
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              Descreva a página que você quer — ou anexe uma imagem de referência (
              <Icons.ImagePlus size={12} className="inline" />) e eu recrio fiel, em <b>seções</b> que você reordena e
              edita pelo menu à esquerda.
            </p>
            <div className="space-y-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="block w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-xs text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={
                m.role === "user"
                  ? "max-w-[85%] rounded-2xl rounded-br-sm bg-indigo-600 px-3 py-2 text-sm text-white"
                  : m.error
                  ? "max-w-[85%] rounded-2xl rounded-bl-sm bg-red-50 px-3 py-2 text-sm text-red-700"
                  : "max-w-[85%] rounded-2xl rounded-bl-sm bg-slate-100 px-3 py-2 text-sm text-slate-700"
              }
            >
              {m.image && (
                <img src={m.image} alt="referência" className="mb-1.5 max-h-40 w-full rounded-lg object-cover" />
              )}
              {m.content}
            </div>
          </div>
        ))}

        {busy && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-slate-100 px-3 py-2 text-sm text-slate-500">
              <Icons.Loader2 size={14} className="animate-spin" />
              {progress ? `Gerando a página… (${progress})` : "Montando…"}
            </div>
          </div>
        )}
      </div>

      {image && (
        <div className="flex items-center gap-2 border-t border-slate-200 px-3 pt-2">
          <div className="relative">
            <img src={image.preview} alt="referência" className="h-12 w-12 rounded-md border border-slate-200 object-cover" />
            <button
              onClick={() => setImage(null)}
              className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-700 text-white"
              title="Remover imagem"
            >
              <Icons.X size={10} />
            </button>
          </div>
          <span className="text-xs text-slate-500">Imagem de referência anexada</span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 border-t border-slate-200 p-3"
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            pickImage(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex h-9 w-9 flex-none items-center justify-center rounded-lg border border-slate-300 text-slate-500 hover:border-indigo-400 hover:text-indigo-600"
          title="Anexar imagem de referência"
        >
          <Icons.ImagePlus size={16} />
        </button>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={2}
          placeholder={image ? "Descreva ajustes (opcional) e envie…" : "Ex.: crie uma página para captar WhatsApp de um infoproduto..."}
          className="flex-1 resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
        />
        <button
          type="submit"
          disabled={busy || (!input.trim() && !image)}
          className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-indigo-600 text-white disabled:opacity-40"
        >
          <Icons.Send size={16} />
        </button>
      </form>
    </div>
  );
}
