// Registro das páginas fixas (código React) trazidas do projeto anterior.
// Elas não ficam no banco como as do construtor; aqui listamos as rotas para
// exibi-las em "Minhas páginas" e permitir configurar o Pixel de cada uma.

import { admin, publicApi } from "./api";

export type FixedPage = {
  route: string; // ex.: "vsl-oficial" (sem a barra)
  name: string;
  description: string;
};

export const FIXED_PAGES: FixedPage[] = [
  { route: "vsl-oficial", name: "VSL Oficial", description: "Página de vídeo de vendas (Coex)" },
  { route: "clinicas-ai", name: "Clínicas AI", description: "Landing de automação para clínicas" },
  { route: "clinicas", name: "Clínicas (home)", description: "Landing principal de clínicas" },
  { route: "diagnostico", name: "Diagnóstico (quiz)", description: "Quiz de diagnóstico com captura de lead" },
];

export type PixelSettings = { pixelId: string; pixelEvent: string };

// Configurações (pixel) de todas as fixas — para a tela admin.
export async function listFixedSettings(): Promise<Record<string, PixelSettings>> {
  const { settings } = await admin({ action: "fixed.list" });
  return settings || {};
}

export async function saveFixedSettings(route: string, s: PixelSettings): Promise<void> {
  await admin({ action: "fixed.saveSettings", route, pixelId: s.pixelId, pixelEvent: s.pixelEvent });
}

// Leitura pública do pixel de uma rota fixa (para injetar na própria página).
export async function getFixedPixel(route: string): Promise<PixelSettings> {
  try {
    const r = await publicApi({ action: "fixedSettings", route });
    return { pixelId: r.pixelId || "", pixelEvent: r.pixelEvent || "" };
  } catch {
    return { pixelId: "", pixelEvent: "" };
  }
}
