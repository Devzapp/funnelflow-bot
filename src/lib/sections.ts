// Modo "seções híbridas": a página é uma lista ordenada de SEÇÕES, cada uma um
// fragmento de HTML autossuficiente (fiel, gerado pela IA ou editado à mão).
// No construtor dá pra reordenar, ocultar, duplicar, remover, renomear e editar
// cada seção. Na hora de renderizar, os HTMLs das seções visíveis são
// concatenados num único documento (que o HtmlPageView embrulha com o
// viewport/base responsivo + a ponte de formulário).

export type Section = {
  id: string;
  name: string;
  html: string;
  hidden?: boolean;
};

let counter = 0;
export function newSection(name = "Nova seção", html = ""): Section {
  counter += 1;
  return { id: `sec-${Date.now()}-${counter}`, name, html };
}

// Junta as seções visíveis num único HTML. Cada seção já traz seu próprio CSS
// (escopado). O HtmlPageView cuida de <head>/viewport/base + a ponte.
export function sectionsToHtml(sections: Section[] | undefined): string {
  return (sections || [])
    .filter((s) => s && !s.hidden && s.html)
    .map((s) => s.html)
    .join("\n");
}

// Move um item do array para outra posição (helper de reordenar).
export function moveSection(sections: Section[], from: number, to: number): Section[] {
  if (to < 0 || to >= sections.length || from === to) return sections;
  const next = sections.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
