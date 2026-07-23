// Definição central dos blocos do construtor de páginas.
// A paleta (menu esquerdo), o painel de config (direita) e o renderer
// (preview + página pública) são todos gerados a partir daqui.
// Para criar um bloco novo: (1) adicione o BlockType, (2) crie a entrada em
// BLOCK_DEFS, (3) adicione o case de render em PageView.tsx.

export type Block = {
  id: string;
  type: BlockType;
  orderIndex: number;
  contentJson: Record<string, any>;
  styleJson: Record<string, any>;
  isActive: boolean;
};

export type BlockType =
  | "logo"
  | "image"
  | "video"
  | "headline"
  | "subheadline"
  | "text"
  | "benefits"
  | "testimonial"
  | "countdown"
  | "button"
  | "name"
  | "email"
  | "phone"
  | "consent"
  | "faq"
  | "footer";

export type Field = {
  key: string;
  label: string;
  scope: "content" | "style";
  type: "text" | "textarea" | "color" | "select" | "number" | "list" | "boolean";
  options?: { value: string; label: string }[];
  placeholder?: string;
};

export type BlockDef = {
  type: BlockType;
  label: string;
  icon: string; // nome do ícone lucide-react
  defaultContent: Record<string, any>;
  defaultStyle: Record<string, any>;
  fields: Field[];
};

const alignField: Field = {
  key: "textAlign",
  label: "Alinhamento",
  scope: "style",
  type: "select",
  options: [
    { value: "left", label: "Esquerda" },
    { value: "center", label: "Centro" },
    { value: "right", label: "Direita" },
  ],
};

export const BLOCK_DEFS: Record<BlockType, BlockDef> = {
  logo: {
    type: "logo",
    label: "Logo",
    icon: "Sparkles",
    defaultContent: { url: "", alt: "Logo" },
    defaultStyle: { height: "44px", align: "center" },
    fields: [
      { key: "url", label: "URL da imagem", scope: "content", type: "text", placeholder: "https://..." },
      { key: "height", label: "Altura (px)", scope: "style", type: "text", placeholder: "44px" },
      {
        key: "align",
        label: "Alinhamento",
        scope: "style",
        type: "select",
        options: [
          { value: "left", label: "Esquerda" },
          { value: "center", label: "Centro" },
          { value: "right", label: "Direita" },
        ],
      },
    ],
  },
  image: {
    type: "image",
    label: "Imagem",
    icon: "Image",
    defaultContent: { url: "", alt: "" },
    defaultStyle: { radius: "12px" },
    fields: [
      { key: "url", label: "URL da imagem", scope: "content", type: "text", placeholder: "https://..." },
      { key: "alt", label: "Texto alternativo", scope: "content", type: "text" },
      { key: "radius", label: "Arredondamento", scope: "style", type: "text", placeholder: "12px" },
    ],
  },
  video: {
    type: "video",
    label: "Vídeo",
    icon: "Video",
    defaultContent: { url: "" },
    defaultStyle: {},
    fields: [{ key: "url", label: "URL (YouTube/embed)", scope: "content", type: "text" }],
  },
  headline: {
    type: "headline",
    label: "Título",
    icon: "Heading1",
    defaultContent: { text: "Seu título aqui" },
    defaultStyle: { fontSize: "32px", fontWeight: "800", textAlign: "center", color: "#0f172a" },
    fields: [
      { key: "text", label: "Texto", scope: "content", type: "textarea" },
      { key: "fontSize", label: "Tamanho da fonte", scope: "style", type: "text", placeholder: "32px" },
      { key: "color", label: "Cor", scope: "style", type: "color" },
      alignField,
    ],
  },
  subheadline: {
    type: "subheadline",
    label: "Subtítulo",
    icon: "Heading2",
    defaultContent: { text: "Seu subtítulo aqui" },
    defaultStyle: { fontSize: "18px", textAlign: "center", color: "#64748b" },
    fields: [
      { key: "text", label: "Texto", scope: "content", type: "textarea" },
      { key: "fontSize", label: "Tamanho da fonte", scope: "style", type: "text" },
      { key: "color", label: "Cor", scope: "style", type: "color" },
      alignField,
    ],
  },
  text: {
    type: "text",
    label: "Texto",
    icon: "Type",
    defaultContent: { text: "Escreva um parágrafo aqui." },
    defaultStyle: { fontSize: "16px", textAlign: "center", color: "#475569" },
    fields: [
      { key: "text", label: "Texto", scope: "content", type: "textarea" },
      { key: "fontSize", label: "Tamanho da fonte", scope: "style", type: "text" },
      { key: "color", label: "Cor", scope: "style", type: "color" },
      alignField,
    ],
  },
  benefits: {
    type: "benefits",
    label: "Benefícios",
    icon: "ListChecks",
    defaultContent: { items: ["Benefício 1", "Benefício 2", "Benefício 3"] },
    defaultStyle: { color: "#334155" },
    fields: [
      { key: "items", label: "Itens (um por linha)", scope: "content", type: "list" },
      { key: "color", label: "Cor do texto", scope: "style", type: "color" },
    ],
  },
  testimonial: {
    type: "testimonial",
    label: "Depoimento",
    icon: "Quote",
    defaultContent: { text: "Esse produto mudou meu jogo!", author: "Cliente satisfeito" },
    defaultStyle: {},
    fields: [
      { key: "text", label: "Depoimento", scope: "content", type: "textarea" },
      { key: "author", label: "Autor", scope: "content", type: "text" },
    ],
  },
  countdown: {
    type: "countdown",
    label: "Contador",
    icon: "Timer",
    defaultContent: { minutes: 15, label: "Oferta expira em" },
    defaultStyle: {},
    fields: [
      { key: "label", label: "Texto", scope: "content", type: "text" },
      { key: "minutes", label: "Minutos", scope: "content", type: "number" },
    ],
  },
  button: {
    type: "button",
    label: "Botão",
    icon: "MousePointerClick",
    defaultContent: { text: "Continuar", href: "" },
    defaultStyle: { radius: "10px", size: "lg", align: "center" },
    fields: [
      { key: "text", label: "Texto do botão", scope: "content", type: "text" },
      { key: "href", label: "Link (URL)", scope: "content", type: "text", placeholder: "https://..." },
      { key: "radius", label: "Arredondamento", scope: "style", type: "text", placeholder: "10px" },
      {
        key: "size",
        label: "Tamanho",
        scope: "style",
        type: "select",
        options: [
          { value: "sm", label: "Pequeno" },
          { value: "md", label: "Médio" },
          { value: "lg", label: "Grande" },
        ],
      },
      {
        key: "align",
        label: "Alinhamento",
        scope: "style",
        type: "select",
        options: [
          { value: "left", label: "Esquerda" },
          { value: "center", label: "Centro" },
          { value: "right", label: "Direita" },
        ],
      },
    ],
  },
  name: {
    type: "name",
    label: "Campo de nome",
    icon: "User",
    defaultContent: { label: "Seu nome", placeholder: "Nome completo", required: false },
    defaultStyle: {},
    fields: [
      { key: "label", label: "Rótulo do campo", scope: "content", type: "text" },
      { key: "placeholder", label: "Placeholder", scope: "content", type: "text" },
      { key: "required", label: "Obrigatório", scope: "content", type: "boolean" },
    ],
  },
  email: {
    type: "email",
    label: "Campo de e-mail",
    icon: "Mail",
    defaultContent: { label: "Seu e-mail", placeholder: "voce@email.com", required: false },
    defaultStyle: {},
    fields: [
      { key: "label", label: "Rótulo do campo", scope: "content", type: "text" },
      { key: "placeholder", label: "Placeholder", scope: "content", type: "text" },
      { key: "required", label: "Obrigatório", scope: "content", type: "boolean" },
    ],
  },
  phone: {
    type: "phone",
    label: "Campo de telefone",
    icon: "Phone",
    defaultContent: { label: "Digite seu telefone", placeholder: "(11) 99999-9999", required: true },
    defaultStyle: {},
    fields: [
      { key: "label", label: "Rótulo do campo", scope: "content", type: "text" },
      { key: "placeholder", label: "Placeholder", scope: "content", type: "text" },
      { key: "required", label: "Obrigatório", scope: "content", type: "boolean" },
    ],
  },
  consent: {
    type: "consent",
    label: "Checkbox de aceite",
    icon: "CircleCheck",
    defaultContent: { text: "Concordo em receber contato.", required: false },
    defaultStyle: { fontSize: "12px", textAlign: "center", color: "#94a3b8" },
    fields: [
      { key: "text", label: "Texto de consentimento", scope: "content", type: "textarea" },
      { key: "required", label: "Obrigatório", scope: "content", type: "boolean" },
    ],
  },
  faq: {
    type: "faq",
    label: "FAQ",
    icon: "MessagesSquare",
    defaultContent: {
      items: [{ q: "Como funciona?", a: "É simples e rápido." }],
    },
    defaultStyle: {},
    fields: [{ key: "items", label: "Perguntas (pergunta | resposta por linha)", scope: "content", type: "list" }],
  },
  footer: {
    type: "footer",
    label: "Rodapé",
    icon: "PanelBottom",
    defaultContent: { text: "© Sua Empresa · Todos os direitos reservados" },
    defaultStyle: { fontSize: "12px", textAlign: "center", color: "#94a3b8" },
    fields: [
      { key: "text", label: "Texto", scope: "content", type: "textarea" },
      { key: "color", label: "Cor", scope: "style", type: "color" },
    ],
  },
};

export const PALETTE: BlockType[] = [
  "logo",
  "image",
  "video",
  "headline",
  "subheadline",
  "text",
  "benefits",
  "testimonial",
  "countdown",
  "button",
  "name",
  "email",
  "phone",
  "consent",
  "faq",
  "footer",
];

let counter = 0;
export function newBlockId(): string {
  counter += 1;
  return `blk-${Date.now()}-${counter}`;
}

export function newBlock(type: BlockType, orderIndex: number): Block {
  const def = BLOCK_DEFS[type];
  return {
    id: newBlockId(),
    type,
    orderIndex,
    contentJson: JSON.parse(JSON.stringify(def.defaultContent)),
    styleJson: JSON.parse(JSON.stringify(def.defaultStyle)),
    isActive: true,
  };
}
