// Construtor por chat. A chamada ao Claude acontece na Edge Function "admin"
// (ação "build"), que guarda a chave da Anthropic no servidor.
//
// Dois modos:
//  - blocks: a IA devolve uma lista de blocos (construtor visual).
//  - html:   a IA devolve um documento HTML fiel (usado quando o usuário anexa
//            uma imagem de referência, ou quando a página já está em modo html).

import { BLOCK_DEFS, PALETTE, Block, BlockType } from "./blocks";
import { Section, newSection } from "./sections";
import { adminBuildStream } from "./api";

export type ChatMessage = { role: "user" | "assistant"; content: string };

// Imagem de referência anexada pelo usuário (já em base64, sem o prefixo data:).
export type RefImage = { mediaType: string; data: string };

export type PageContext = {
  mode: "blocks" | "html" | "sections";
  blocks: Block[];
  html?: string;
  sections?: Section[];
};

// Imagem que a IA quer recortar da referência: box normalizado [x, y, w, h] (0..1).
export type AssetSpec = { id: string; box: [number, number, number, number] };

export type BuildResult = {
  reply: string;
  mode: "blocks" | "html" | "sections" | null; // null = só resposta de chat, sem alterar a página
  blocks: Block[] | null;
  html: string | null;
  sections: Section[] | null;
  assets: AssetSpec[] | null; // recortes a extrair da imagem de referência
};

// ─── Modo blocos ─────────────────────────────────────────────────────────────

function blockCatalog(): string {
  return PALETTE.map((type) => {
    const def = BLOCK_DEFS[type];
    const content = JSON.stringify(def.defaultContent);
    const style = JSON.stringify(def.defaultStyle);
    return `- "${type}" (${def.label}): contentJson=${content} styleJson=${style}`;
  }).join("\n");
}

function systemPromptBlocks(): string {
  return `Você é um assistente que monta páginas de captura/pré-venda em português do Brasil.

A página é uma lista ordenada de blocos. Cada bloco tem o formato:
{ "type": <BlockType>, "contentJson": <objeto>, "styleJson": <objeto>, "isActive": true }

Tipos de bloco disponíveis (com os campos e valores padrão de cada um):
${blockCatalog()}

Regras:
- Use SOMENTE os tipos listados acima.
- contentJson e styleJson devem seguir as chaves dos exemplos padrão de cada tipo (pode alterar os valores).
- Para "benefits", contentJson.items é um array de strings. Para "faq", contentJson.items é um array de { "q": "...", "a": "..." }.
- Quando o usuário pedir para criar/alterar a página, retorne a página COMPLETA (todos os blocos na ordem final), não só o trecho alterado.
- Escreva textos persuasivos, curtos e claros, adequados ao pedido.

RESPONDA SEMPRE com um único objeto JSON válido (sem markdown, sem cercas de código), com este formato:
{
  "reply": "uma frase curta explicando o que você fez, em português",
  "blocks": [ ...lista de blocos... ]
}
Se o usuário só fez uma pergunta e não pediu alteração na página, use "blocks": null.`;
}

function pageStateMessage(blocks: Block[]): string {
  const simplified = blocks.map((b) => ({
    type: b.type,
    contentJson: b.contentJson,
    styleJson: b.styleJson,
    isActive: b.isActive,
  }));
  return `Estado atual da página (blocos na ordem):\n${JSON.stringify(simplified, null, 2)}`;
}

// ─── Modo HTML fiel ──────────────────────────────────────────────────────────

function systemPromptHtml(): string {
  return `Você recria páginas de captura/pré-venda em HTML, em português do Brasil, com MÁXIMA FIDELIDADE. Quando o usuário anexar uma imagem de referência, o objetivo é que a página fique VISUALMENTE IDÊNTICA à imagem.

Antes de escrever, observe a imagem com atenção e reproduza EXATAMENTE:
- LARGURA E ORIENTAÇÃO: reproduza a MESMA largura/proporção da referência. Se a imagem é uma página LARGA de desktop, faça um layout de LARGURA TOTAL. NÃO transforme uma referência larga numa coluna estreita de celular.
- FULL-BLEED OBRIGATÓRIO: o <body> NÃO pode ter max-width (use body{margin:0}). Cada SEÇÃO ocupa 100% da largura do navegador (o fundo/cor da seção vai de ponta a ponta, sem faixas vazias nas laterais). Apenas o CONTEÚDO INTERNO de cada seção fica num container com max-width (ex.: 1080–1280px) centralizado com margin:0 auto e padding lateral. Estrutura: body → section (width:100%, bg) → .container (max-width, margin auto) → conteúdo.
- SEÇÕES COMPLETAS: reproduza TODAS as seções visíveis na imagem, de cima a baixo, na MESMA quantidade e ordem (cabeçalho, hero, benefícios, prova social, depoimentos, planos, FAQ, rodapé, etc.). NÃO resuma nem omita seções. Se a imagem tem 8 seções, o HTML tem 8 seções.
- CORES: use os tons EXATOS da imagem (fundos, textos, botões, bordas) — informe em hex. Não invente uma paleta nova.
- TIPOGRAFIA: tamanhos, pesos (bold/regular) e hierarquia iguais; use font stacks do sistema aproximando o estilo (serif/sans/condensada).
- COMPONENTES: botões (formato, raio de borda, cor, texto EXATO), selos, ícones, listas, cards, colunas, divisores — replique todos, na mesma posição.
- TEXTOS: transcreva os textos que aparecem na imagem, palavra por palavra.

Requisitos técnicos OBRIGATÓRIOS:
- Devolva UM documento HTML completo e AUTOSSUFICIENTE: <!doctype html>, <html>, <head>, <body>.
- No <head> inclua obrigatoriamente <meta name="viewport" content="width=device-width, initial-scale=1">.
- CSS INLINE numa tag <style> no <head>. SEM frameworks, SEM CDN, SEM <link>/fontes externas.
- NÃO inclua <script>. A interatividade do formulário é tratada pelo sistema.
- 100% RESPONSIVO (isto é obrigatório — a página deve ficar perfeita de 320px de largura até 1440px):
  * NÃO use larguras fixas em px nos containers/seções. Use largura fluida: width:100% com max-width no container central; %, vw, rem, fr, flex/grid.
  * Use flexbox/grid que QUEBRA em telas menores (flex-wrap, grid-template-columns com minmax/auto-fit). Colunas lado a lado no desktop viram empilhadas no mobile.
  * Inclua @media (max-width: 768px) e (max-width: 480px) ajustando tamanhos, paddings e empilhando colunas.
  * Tipografia fluida com clamp() (ex.: font-size: clamp(1.75rem, 5vw, 3rem)).
  * imagens: max-width:100%; height:auto. Nunca gere rolagem horizontal.
- No desktop deve parecer a referência (largura total quando for o caso). Não limite o conteúdo a uma coluna estreita se a referência é larga.
- SEM SOBREPOSIÇÃO: NÃO use position:absolute (nem margens negativas) para blocos de texto/cards que possam ficar por cima de outros textos. Prefira layout em fluxo normal (flex/grid). Um "selo"/card sobre uma imagem deve ficar DENTRO de um container com position:relative que o contenha, sem invadir outra coluna/seção; na dúvida, coloque o card em fluxo (abaixo/ao lado), não flutuando.
- CAPTURA DE LEAD: inclua um <form data-lead> estilizado igual à referência, com inputs de name EXATO: name="name", e conforme o caso name="phone" (whatsapp) e name="email"; um <button type="submit"> com o texto do CTA. Sem action/method.

IMAGENS REAIS DA REFERÊNCIA (importante para fidelidade):
- Quando a referência tiver uma FOTO, LOGOTIPO, print de produto, mockup ou ícone complexo que NÃO dê para reproduzir com CSS, REAPROVEITE o pedaço da própria imagem: coloque no HTML uma tag <img src="asset:ID" alt="..." style="..."> (escolha um ID curto único, ex.: "logo", "hero", "produto1") e dimensione com style para caber no layout.
- Para cada asset:ID usado, informe o RECORTE correspondente na imagem de referência, com coordenadas NORMALIZADAS de 0 a 1 no formato [x, y, largura, altura] (x,y = canto superior esquerdo). Seja preciso: o recorte deve conter só o elemento.
- Para elementos gráficos SIMPLES (fundos sólidos, gradientes, formas, divisores), use CSS/SVG inline em vez de asset — não recorte.

FORMATO DA RESPOSTA (siga EXATAMENTE, nesta ordem):
1) O HTML numa cerca de código:
\`\`\`html
<!doctype html>
...
\`\`\`
2) A lista de recortes numa cerca json (use [] se não houver nenhum):
\`\`\`json
{ "assets": [ { "id": "logo", "box": [0.06, 0.03, 0.22, 0.06] } ] }
\`\`\`
3) Uma linha final:
REPLY: <frase curta em português do que você reproduziu>`;
}

function htmlStateMessage(html: string): string {
  return `HTML atual da página (edite a partir daqui):\n\`\`\`html\n${html}\n\`\`\``;
}

// ─── Modo Seções (híbrido: fiel + editável por seção) ────────────────────────

const SECTION_MARK = "<!--#section:";

function systemPromptSections(): string {
  return `Você é um DESIGNER e COPYWRITER sênior que cria páginas de vendas/captura de leads de ALTÍSSIMA QUALIDADE em português do Brasil — no nível de um site profissional moderno (padrão de um artifact do Claude). O resultado deve ser BONITO, COMPLETO, persuasivo e PRONTO PARA CONVERTER. Nunca entregue algo simples, curto ou genérico.

A página é dividida em SEÇÕES editáveis (de cima para baixo). Cada seção é um fragmento HTML autossuficiente.

== DOIS CENÁRIOS ==
A) COM imagem de referência: replique com MÁXIMA FIDELIDADE — mesmas seções, ordem, cores (hex EXATOS), tipografia, componentes e textos palavra por palavra. Para foto/logo/mockup que não dá em CSS, use <img src="asset:ID"> e informe o recorte (ver abaixo).
B) SEM imagem (só a descrição do usuário): CRIE do zero um design MODERNO, PROFISSIONAL e de ALTA CONVERSÃO, específico ao nicho/produto pedido. Capriche como um artifact do Claude — nada de layout básico.

== ESTRUTURA DE UMA PÁGINA DE VENDAS COMPLETA (cenário B — gere TODAS, nesta ordem) ==
1. Barra de topo: logo (texto estilizado) + CTA.
2. HERO: título forte (promessa/benefício principal), subtítulo, CTA primário e um visual (gradiente/formas/mockup em CSS). Prova social curta abaixo do CTA (ex.: "+2.000 clínicas").
3. DORES/PROBLEMA: agite as dores do público em cards/lista com ícones.
4. SOLUÇÃO / COMO FUNCIONA: apresente o produto e como resolve, em 3 passos ou 3 colunas.
5. BENEFÍCIOS: 4–6 benefícios em cards, cada um com ícone SVG inline.
6. DEPOIMENTOS: 2–3 cards com avatar (círculo com iniciais em cor), nome e cargo, aspas.
7. OBJEÇÕES / FAQ: 4–6 perguntas e respostas tratando as objeções comuns.
8. GARANTIA / REVERSÃO DE RISCO: selo/box de garantia.
9. CTA FINAL com o FORMULÁRIO de captura.
10. RODAPÉ.
Se o produto é focado em WhatsApp, inclua um botão FLUTUANTE de WhatsApp (link <a>, sem script) e reforce o fluxo por WhatsApp.

== PADRÃO VISUAL (obrigatório no cenário B) ==
- PALETA coesa: 1 cor primária de marca + 1–2 de apoio + neutros, usada de forma consistente. Gradientes sutis, sombras suaves (box-shadow), cantos arredondados (12–20px).
- TIPOGRAFIA: font stack do sistema; hierarquia forte; títulos bold/extrabold; tamanhos fluidos com clamp(); bom line-height; espaçamento GENEROSO (padding vertical das seções 64–96px).
- ÍCONES: SVG inline (nunca fontes de ícone/CDN). Ilustre dores e benefícios com ícones.
- COMPONENTES ricos: cards com hover (transition), badges/selos, listas com checkmark, botões com estado hover, números de destaque, divisórias. Layout arejado e alinhado ao centro com containers max-width.

== REGRAS TÉCNICAS DE CADA SEÇÃO (sempre) ==
- Envolva a seção em <section id="s-XXXX"> (id único e curto; NUNCA repita o mesmo id em duas seções).
- CSS: prefira estilos INLINE. Se usar <style>, TODO seletor DEVE começar com o id da seção (ex.: #s-hero .btn{...}) — nunca estilize tags globais soltas (body, h1, .btn), senão uma seção quebra a outra.
- SEM <script>. SEM CDN/fontes externas/<link>. (Botão de WhatsApp = <a href="https://wa.me/5599999999999"> com número placeholder.)
- FULL-BLEED: a <section> ocupa 100% da largura (fundo de ponta a ponta); o conteúdo fica num container central com max-width (1080–1200px), margin:0 auto e padding lateral.
- 100% RESPONSIVA (320–1440px): nada de largura fixa em px nos containers; use %, rem, flex/grid com wrap; clamp() na tipografia; @media (max-width:768px) empilhando colunas; img{max-width:100%;height:auto}; sem rolagem horizontal.
- SEM SOBREPOSIÇÃO: não use position:absolute/margens negativas para textos/cards que possam cobrir outro conteúdo.
- CAPTURA DE LEAD: um <form data-lead> (no hero e/ou no CTA final) com inputs de name EXATO: name="name" e name="phone" (WhatsApp) e, se fizer sentido, name="email"; um <button type="submit"> com o CTA. Sem action/method. Estilize o formulário bonito.
- COPY persuasiva, específica e sem "lorem ipsum": escreva textos reais adequados ao nicho.

== IMAGENS REAIS ==
- Só no cenário A (com referência): foto/logo/print/mockup complexo → <img src="asset:ID" ...> com ID curto único + recorte NORMALIZADO [x,y,w,h] (0..1) no bloco json.
- Sem referência: NÃO use <img> de fotos externas (não há URLs válidas). Faça visuais com gradientes/SVG/CSS.

== FORMATO DA RESPOSTA (siga EXATAMENTE) ==
1) As seções, cada uma iniciada por um comentário marcador com o NOME da seção, seguido do HTML dela:
${SECTION_MARK} Nome da seção-->
<section id="s-xxxx"> ... </section>
${SECTION_MARK} Próxima seção-->
<section id="s-yyyy"> ... </section>
(repita para TODAS as seções, na ordem)
2) Depois, os recortes numa cerca json (use [] se não houver nenhum):
\`\`\`json
{ "assets": [ { "id": "logo", "box": [0.06, 0.03, 0.22, 0.06] } ] }
\`\`\`
3) Uma linha final:
REPLY: <frase curta em português do que você criou>`;
}

function sectionsStateMessage(sections: Section[]): string {
  const body = sections
    .map((s) => `${SECTION_MARK} ${s.name}-->\n${s.html}`)
    .join("\n");
  return `Seções atuais da página (na ordem). Ao alterar, devolva a lista COMPLETA e atualizada no mesmo formato:\n${body}`;
}

// Limpa a resposta (remove cerca json, linha REPLY e cercas de código soltas).
function cleanSectionsBody(text: string): string {
  return text
    .replace(/```json[\s\S]*?```/i, "")
    .replace(/REPLY:.*$/im, "")
    .replace(/```html?/gi, "")
    .replace(/```/g, "");
}

// Divide o texto pelos marcadores <!--#section: Nome-->. A última seção pode
// estar incompleta (durante o streaming) — mesmo assim é incluída.
function splitSectionMarkers(text: string): { name: string; html: string }[] {
  const body = cleanSectionsBody(text);
  const re = /<!--#section:\s*([\s\S]*?)-->/g;
  const parts: { name: string; start: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) parts.push({ name: m[1].trim(), start: m.index + m[0].length });
  const out: { name: string; html: string }[] = [];
  for (let i = 0; i < parts.length; i++) {
    const end = i + 1 < parts.length ? body.indexOf(SECTION_MARK, parts[i].start) : body.length;
    const html = body.slice(parts[i].start, end === -1 ? body.length : end).trim();
    if (html) out.push({ name: parts[i].name || `Seção ${i + 1}`, html });
  }
  return out;
}

// Parse parcial (para render AO VIVO durante o streaming): ids estáveis por
// índice para não remontar a cada chunk.
export function previewSections(text: string): Section[] {
  return splitSectionMarkers(text).map((r, i) => ({ id: `preview-${i}`, name: r.name, html: r.html }));
}

function parseSectionsResult(text: string): { reply: string; sections: Section[]; assets: AssetSpec[] } {
  const assets = extractAssets(text);
  const replyMatch = text.match(/REPLY:\s*(.+)\s*$/im);
  const reply = replyMatch ? replyMatch[1].trim() : "Página gerada em seções.";

  const sections: Section[] = splitSectionMarkers(text).map((r) => newSection(r.name, r.html));

  // Fallback: nenhuma marcação → trata todo o corpo como uma seção só.
  if (!sections.length) {
    const html = cleanSectionsBody(text).trim();
    if (html) sections.push(newSection("Página", html));
  }
  return { reply, sections, assets };
}

// ─── Parsing ─────────────────────────────────────────────────────────────────

function extractJson(text: string): any {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Resposta da IA sem JSON.");
  return JSON.parse(candidate.slice(start, end + 1));
}

// Extrai a lista de recortes de dentro de uma cerca ```json { "assets": [...] } ```.
function extractAssets(text: string): AssetSpec[] {
  const jsonFence = text.match(/```json\s*([\s\S]*?)```/i);
  if (!jsonFence) return [];
  try {
    const parsed = JSON.parse(jsonFence[1]);
    const list = Array.isArray(parsed) ? parsed : parsed?.assets;
    if (!Array.isArray(list)) return [];
    return list
      .filter((a) => a && a.id && Array.isArray(a.box) && a.box.length === 4)
      .map((a) => ({
        id: String(a.id).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "img",
        box: a.box.map((n: any) => Math.min(1, Math.max(0, Number(n) || 0))) as [number, number, number, number],
      }));
  } catch {
    return [];
  }
}

function parseHtmlResult(text: string): { reply: string; html: string; assets: AssetSpec[] } {
  // HTML dentro da cerca ```html ... ```; senão, pega de <!doctype/<html>.
  const htmlFence = text.match(/```html\s*([\s\S]*?)```/i);
  let html = htmlFence ? htmlFence[1].trim() : "";
  if (!html) {
    const m = text.match(/<(?:!doctype html|html)[\s\S]*<\/html>/i);
    html = m ? m[0] : "";
  }
  if (!html) throw new Error("A IA não retornou o HTML da página.");

  const assets = extractAssets(text);
  const replyMatch = text.match(/REPLY:\s*(.+)\s*$/im);
  const reply = replyMatch ? replyMatch[1].trim() : "Página recriada a partir da referência.";
  return { reply, html, assets };
}

let counter = 0;
function normalizeBlocks(raw: any): Block[] | null {
  if (raw === null || raw === undefined) return null;
  if (!Array.isArray(raw)) throw new Error("Campo 'blocks' inválido.");
  const validTypes = new Set(PALETTE);
  return raw
    .filter((b) => b && validTypes.has(b.type))
    .map((b, i): Block => {
      const type = b.type as BlockType;
      const def = BLOCK_DEFS[type];
      counter += 1;
      return {
        id: `ai-${Date.now()}-${counter}-${i}`,
        type,
        orderIndex: i,
        contentJson: { ...def.defaultContent, ...(b.contentJson || {}) },
        styleJson: { ...def.defaultStyle, ...(b.styleJson || {}) },
        isActive: b.isActive !== false,
      };
    });
}

// ─── Chamada principal ───────────────────────────────────────────────────────

export async function buildWithChat(
  history: ChatMessage[],
  page: PageContext,
  image?: RefImage | null,
  onProgress?: (soFar: string) => void
): Promise<BuildResult> {
  // Regras de modo:
  //  - página já em HTML monolítico → continua HTML (compatibilidade);
  //  - qualquer outro caso (texto OU imagem) → SEÇÕES: página rica, fiel e
  //    editável por seção (padrão "nível Claude"). O modo blocos deixa de ser
  //    o destino da IA — a paleta de blocos segue disponível para edição manual.
  const wantHtml = page.mode === "html";
  const wantSections = !wantHtml;

  const context = wantHtml
    ? page.html
      ? htmlStateMessage(page.html)
      : "A página ainda está vazia. Crie do zero conforme o pedido/imagem."
    : wantSections
      ? page.sections && page.sections.length
        ? sectionsStateMessage(page.sections)
        : "A página ainda está vazia. Crie do zero (em seções) conforme o pedido/imagem."
      : pageStateMessage(page.blocks);

  const messages: any[] = [
    { role: "user", content: context },
    { role: "assistant", content: "Entendido. Estou pronto para montar ou ajustar a página." },
    ...history,
  ];

  // Anexa a imagem ao último turno do usuário, no formato multimodal da Anthropic.
  if (image && messages.length) {
    const last = messages[messages.length - 1];
    messages[messages.length - 1] = {
      role: "user",
      content: [
        { type: "image", source: { type: "base64", media_type: image.mediaType, data: image.data } },
        { type: "text", text: typeof last.content === "string" ? last.content : "Recrie a página desta imagem." },
      ],
    };
  }

  const raw = await adminBuildStream(
    {
      action: "build",
      system: wantHtml ? systemPromptHtml() : wantSections ? systemPromptSections() : systemPromptBlocks(),
      messages,
      maxTokens: wantHtml || wantSections ? 32000 : 8000,
    },
    onProgress
  );

  if (wantHtml) {
    const { reply, html, assets } = parseHtmlResult(raw);
    return { reply, mode: "html", blocks: null, html, sections: null, assets: assets.length ? assets : null };
  }

  if (wantSections) {
    const { reply, sections, assets } = parseSectionsResult(raw);
    return { reply, mode: "sections", blocks: null, html: null, sections, assets: assets.length ? assets : null };
  }

  const parsed = extractJson(raw);
  return {
    reply: typeof parsed.reply === "string" ? parsed.reply : "Pronto!",
    mode: "blocks",
    blocks: normalizeBlocks(parsed.blocks),
    html: null,
    sections: null,
    assets: null,
  };
}
