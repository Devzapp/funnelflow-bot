import * as React from "react";
import type { LeadInput } from "@/lib/leadsStore";

// Renderiza uma página em modo HTML (documento autossuficiente gerado pela IA)
// dentro de um iframe isolado (sandbox: allow-scripts, SEM allow-same-origin —
// o conteúdo não enxerga o app nem os cookies). Um script controlado é injetado
// para: (1) reportar a altura ao pai e (2) interceptar o envio do formulário
// e mandar os dados do lead por postMessage.

// Remove qualquer <script> que a IA tenha colocado (defesa; o prompt já proíbe).
function stripScripts(html: string): string {
  return (html || "").replace(/<script[\s\S]*?<\/script>/gi, "");
}

// Garante responsividade em QUALQUER página (inclusive as já geradas):
// - <meta viewport> (sem ela, o celular abre a página "encolhida")
// - base CSS: box-sizing, imagens fluidas, sem rolagem horizontal.
const BASE_RESPONSIVE = `<style>
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;max-width:100%;overflow-x:hidden}
img,video{max-width:100%;height:auto}
svg{max-width:100%}
table{max-width:100%}
/* No PC (>=769px), o wrapper de topo do body não pode limitar a largura da
   página (evita faixas brancas nas laterais). Só afeta os filhos diretos do
   body — os max-width internos de componentes continuam intactos. */
@media (min-width:769px){
  body > *:not(script):not(style){max-width:100% !important}
}
</style>`;
const VIEWPORT_META = `<meta name="viewport" content="width=device-width, initial-scale=1">`;

function injectHead(html: string): string {
  const hasViewport = /name=["']viewport["']/i.test(html);
  const inject = (hasViewport ? "" : VIEWPORT_META) + BASE_RESPONSIVE;
  if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, (m) => m + inject);
  if (/<html[^>]*>/i.test(html)) return html.replace(/<html[^>]*>/i, (m) => `${m}<head>${inject}</head>`);
  return `<head>${inject}</head>${html}`;
}

const BRIDGE = `
<script>
(function () {
  function post(m) { parent.postMessage(m, '*'); }
  function sendHeight() {
    var h = Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0);
    post({ __ff: 'height', height: h });
  }
  window.addEventListener('load', sendHeight);
  window.addEventListener('resize', sendHeight);
  try { new ResizeObserver(sendHeight).observe(document.documentElement); } catch (e) {}
  setInterval(sendHeight, 1000);

  document.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var data = {};
    ['name', 'email', 'phone'].forEach(function (k) {
      var el = f.querySelector('[name="' + k + '"]');
      if (el) data[k] = el.value;
    });
    post({ __ff: 'lead', data: data });
  }, true);

  window.addEventListener('message', function (ev) {
    if (ev.data && ev.data.__ff === 'lead-ok') {
      var f = document.querySelector('form');
      var box = f || document.body;
      var note = document.createElement('div');
      note.setAttribute('style', 'padding:18px;margin:12px 0;border-radius:12px;background:rgba(16,185,129,.12);color:#065f46;font-weight:600;text-align:center;font-family:system-ui,sans-serif');
      note.textContent = '\\u2713 Recebemos seu contato!';
      if (f) { f.replaceWith(note); } else { box.appendChild(note); }
      setTimeout(function(){ post({ __ff: 'height', height: document.documentElement.scrollHeight }); }, 50);
    }
  });
})();
</script>`;

function buildSrcDoc(html: string): string {
  const clean = injectHead(stripScripts(html));
  if (/<\/body>/i.test(clean)) return clean.replace(/<\/body>/i, BRIDGE + "</body>");
  return clean + BRIDGE;
}

export function HtmlPageView({
  html,
  interactive = false,
  onSubmit,
  minHeight = 400,
}: {
  html: string;
  interactive?: boolean;
  onSubmit?: (lead: LeadInput) => Promise<void> | void;
  minHeight?: number;
}) {
  const ref = React.useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = React.useState(minHeight);
  const srcDoc = React.useMemo(() => buildSrcDoc(html || ""), [html]);

  React.useEffect(() => {
    async function onMessage(ev: MessageEvent) {
      const iframe = ref.current;
      if (!iframe || ev.source !== iframe.contentWindow) return;
      const msg = ev.data;
      if (!msg || typeof msg !== "object") return;

      if (msg.__ff === "height" && typeof msg.height === "number") {
        setHeight(Math.max(minHeight, Math.ceil(msg.height)));
      } else if (msg.__ff === "lead") {
        const lead: LeadInput = {
          name: msg.data?.name || "",
          email: msg.data?.email || "",
          phone: msg.data?.phone || "",
        };
        if (interactive && onSubmit) {
          try {
            await onSubmit(lead);
          } catch {
            /* falha silenciosa: mostra sucesso mesmo assim */
          }
        }
        iframe.contentWindow?.postMessage({ __ff: "lead-ok" }, "*");
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [interactive, onSubmit, minHeight]);

  return (
    <iframe
      ref={ref}
      title="Página"
      srcDoc={srcDoc}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
      className="w-full border-0"
      style={{ height, display: "block" }}
    />
  );
}
