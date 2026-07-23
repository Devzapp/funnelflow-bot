// Mapeamento entre as colunas do Postgres (snake_case) e o formato usado no
// front (camelCase, timestamps em ms).

export function pageFromRow(r: any) {
  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    status: r.status,
    title: r.title ?? "",
    mode: r.mode ?? "blocks",
    html: r.html ?? "",
    sections: r.sections ?? [],
    pixelId: r.pixel_id ?? "",
    pixelEvent: r.pixel_event ?? "",
    seoTitle: r.seo_title ?? "",
    seoDescription: r.seo_description ?? "",
    ogImage: r.og_image ?? "",
    primaryColor: r.primary_color,
    backgroundColor: r.background_color,
    fontFamily: r.font_family,
    blocks: r.blocks ?? [],
    disabled: !!r.disabled_at,
    createdAt: r.created_at ? Date.parse(r.created_at) : Date.now(),
    updatedAt: r.updated_at ? Date.parse(r.updated_at) : Date.now(),
  };
}

export function userFromRow(r: any) {
  return {
    id: r.id,
    email: r.email,
    name: r.name ?? "",
    role: r.role,
    active: r.active,
    createdAt: r.created_at ? Date.parse(r.created_at) : Date.now(),
  };
}

export function pageToRow(p: any) {
  const row: Record<string, unknown> = {};
  if (p.name !== undefined) row.name = p.name;
  if (p.slug !== undefined) row.slug = p.slug;
  if (p.status !== undefined) row.status = p.status;
  if (p.title !== undefined) row.title = p.title;
  if (p.mode !== undefined) row.mode = p.mode;
  if (p.html !== undefined) row.html = p.html;
  if (p.sections !== undefined) row.sections = p.sections;
  if (p.pixelId !== undefined) row.pixel_id = p.pixelId;
  if (p.pixelEvent !== undefined) row.pixel_event = p.pixelEvent;
  if (p.seoTitle !== undefined) row.seo_title = p.seoTitle;
  if (p.seoDescription !== undefined) row.seo_description = p.seoDescription;
  if (p.ogImage !== undefined) row.og_image = p.ogImage;
  if (p.primaryColor !== undefined) row.primary_color = p.primaryColor;
  if (p.backgroundColor !== undefined) row.background_color = p.backgroundColor;
  if (p.fontFamily !== undefined) row.font_family = p.fontFamily;
  if (p.blocks !== undefined) row.blocks = p.blocks;
  return row;
}

export function leadFromRow(r: any) {
  return {
    id: r.id,
    pageId: r.page_id,
    pageName: r.page_name ?? "",
    slug: r.slug ?? "",
    name: r.name ?? "",
    email: r.email ?? "",
    phone: r.phone ?? "",
    createdAt: r.created_at ? Date.parse(r.created_at) : Date.now(),
  };
}

export function slugify(input: string): string {
  return (input || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 60);
}
