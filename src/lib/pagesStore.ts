// Camada de páginas. Agora tudo vai para o banco (Supabase) através da API
// interna (Edge Function "admin", service_role). O navegador não toca nas
// tabelas — só chama estas funções, que são assíncronas.

import { Block } from "./blocks";
import { Section } from "./sections";
import { admin } from "./api";

export type PageData = {
  id: string;
  name: string;
  slug: string;
  status: "draft" | "active";
  title?: string;
  mode: "blocks" | "html" | "sections";
  html?: string;
  sections?: Section[];
  pixelId?: string;
  pixelEvent?: string;
  seoTitle?: string;
  seoDescription?: string;
  ogImage?: string;
  primaryColor: string;
  backgroundColor: string;
  fontFamily: string;
  blocks: Block[];
  disabled?: boolean; // "excluída" = desabilitada (soft-delete, só super admin)
  createdAt: number;
  updatedAt: number;
  leadCount?: number; // vem preenchido em listPages()
};

export async function listPages(): Promise<PageData[]> {
  const { pages } = await admin({ action: "pages.list" });
  return pages as PageData[];
}

export async function getPage(id: string): Promise<PageData | null> {
  const { page } = await admin({ action: "pages.get", id });
  return (page as PageData) || null;
}

export async function createPage(name: string): Promise<PageData> {
  // Páginas novas nascem em modo "sections": o chat gera uma página rica e
  // editável por seção (padrão "nível Claude"), em vez da paleta de blocos.
  const { page } = await admin({
    action: "pages.create",
    name: name || "Nova página",
    title: name,
    mode: "sections",
    blocks: [],
  });
  return page as PageData;
}

export async function savePage(page: PageData): Promise<PageData> {
  const payload = {
    action: "pages.save",
    id: page.id,
    name: page.name,
    slug: page.slug,
    status: page.status,
    title: page.title,
    mode: page.mode,
    html: page.html,
    sections: page.sections,
    pixelId: page.pixelId,
    pixelEvent: page.pixelEvent,
    seoTitle: page.seoTitle,
    seoDescription: page.seoDescription,
    ogImage: page.ogImage,
    primaryColor: page.primaryColor,
    backgroundColor: page.backgroundColor,
    fontFamily: page.fontFamily,
    blocks: page.blocks.map((b, i) => ({ ...b, orderIndex: i })),
  };
  const { page: saved } = await admin(payload);
  return saved as PageData;
}

// "Excluir" = desabilitar (soft-delete). Só o super admin (validado no servidor).
export async function disablePage(id: string): Promise<PageData> {
  const { page } = await admin({ action: "pages.disable", id });
  return page as PageData;
}

export async function enablePage(id: string): Promise<PageData> {
  const { page } = await admin({ action: "pages.enable", id });
  return page as PageData;
}
