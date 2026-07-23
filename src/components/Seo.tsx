import * as React from "react";

// SEO por página: atualiza <title>, description, Open Graph e Twitter no <head>
// em tempo de execução. Funciona para indexação do Google (que renderiza JS).
// Obs.: pré-visualização de link no WhatsApp/Facebook lê o HTML SEM rodar JS —
// para isso seria preciso pré-renderizar (SSR/prerender); ver nota no deploy.

function upsertMeta(attr: "name" | "property", key: string, content?: string) {
  if (!content) return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLink(rel: string, href?: string) {
  if (!href) return;
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function Seo({
  title,
  description,
  image,
  canonical,
}: {
  title?: string;
  description?: string;
  image?: string;
  canonical?: string;
}) {
  React.useEffect(() => {
    if (title) {
      document.title = title;
      upsertMeta("property", "og:title", title);
      upsertMeta("name", "twitter:title", title);
    }
    if (description) {
      upsertMeta("name", "description", description);
      upsertMeta("property", "og:description", description);
      upsertMeta("name", "twitter:description", description);
    }
    if (image) {
      upsertMeta("property", "og:image", image);
      upsertMeta("name", "twitter:image", image);
    }
    upsertLink("canonical", canonical);
  }, [title, description, image, canonical]);
  return null;
}
