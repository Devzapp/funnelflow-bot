import * as React from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { PageView } from "@/components/PageView";
import { HtmlPageView } from "@/components/HtmlPageView";
import { PageData } from "@/lib/pagesStore";
import { submitLead } from "@/lib/leadsStore";
import { admin, publicApi } from "@/lib/api";
import { FacebookPixel } from "@/components/FacebookPixel";
import { Seo } from "@/components/Seo";
import { sectionsToHtml } from "@/lib/sections";

export default function PublicPage() {
  const { slug } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const preview = params.get("preview") === "1";
  const [page, setPage] = React.useState<PageData | null | undefined>(undefined);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    if (!slug) return;
    let alive = true;
    // No preview (aberto pelo admin) buscamos via API interna, que também
    // devolve rascunhos. No público, via API pública (só páginas ativas).
    const load = preview
      ? admin({ action: "pages.getBySlug", slug })
      : publicApi({ action: "getPage", slug });
    load
      .then((r) => alive && setPage(r.page || null))
      .catch(() => alive && setPage(null));
    return () => {
      alive = false;
    };
  }, [slug, preview]);

  if (page === undefined) return null;

  if (!page)
    return (
      <Notice>
        <p>Página não encontrada.</p>
        <Link to="/admin/pages" className="text-sm text-indigo-600 hover:underline">
          Ir para o painel
        </Link>
      </Notice>
    );

  // Página não publicada só aparece em modo preview (aberto pelo admin).
  if (page.status !== "active" && !preview)
    return (
      <Notice>
        <p>Esta página ainda não foi publicada.</p>
      </Notice>
    );

  // SEO da página (título/descrição/imagem OG). Fica fora do preview? Não —
  // ajuda o admin a ver o título certo na aba. Canonical usa a URL curta /{slug}.
  const seo = (
    <Seo
      title={page.seoTitle || page.title || page.name}
      description={page.seoDescription}
      image={page.ogImage}
      canonical={typeof window !== "undefined" ? `${window.location.origin}/${page.slug}` : undefined}
    />
  );

  // Modo HTML fiel ou Seções: renderiza o documento no iframe. A tela de sucesso
  // é mostrada dentro do próprio iframe (pela ponte), então não usamos `done`.
  if (page.mode === "html" || page.mode === "sections")
    return (
      <div className="min-h-screen">
        {seo}
        {!preview && <FacebookPixel pixelId={page.pixelId} event={page.pixelEvent} />}
        {preview && (
          <div className="bg-amber-400 px-4 py-1.5 text-center text-xs font-medium text-amber-950">
            Modo pré-visualização{page.status !== "active" ? " · não publicada" : ""} — leads não são salvos aqui.
          </div>
        )}
        <HtmlPageView
          html={page.mode === "sections" ? sectionsToHtml(page.sections) : page.html || ""}
          interactive={!preview}
          onSubmit={preview ? undefined : (lead) => submitLead(page.slug, lead)}
          minHeight={typeof window !== "undefined" ? window.innerHeight : 600}
        />
      </div>
    );

  if (done)
    return (
      <div
        className="flex min-h-screen items-center justify-center px-6"
        style={{ background: page.backgroundColor || "#fff", fontFamily: page.fontFamily || "Inter" }}
      >
        {seo}
        <div className="max-w-sm text-center">
          <div
            className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-2xl text-white"
            style={{ background: page.primaryColor || "#4f46e5" }}
          >
            ✓
          </div>
          <h1 className="text-xl font-bold text-slate-900">Recebemos seu contato!</h1>
          <p className="mt-1 text-sm text-slate-500">Em breve entraremos em contato com você.</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen">
      {seo}
      {!preview && <FacebookPixel pixelId={page.pixelId} event={page.pixelEvent} />}
      {preview && (
        <div className="bg-amber-400 px-4 py-1.5 text-center text-xs font-medium text-amber-950">
          Modo pré-visualização{page.status !== "active" ? " · não publicada" : ""} — leads não são salvos aqui.
        </div>
      )}
      <PageView
        page={{
          title: page.title,
          primaryColor: page.primaryColor,
          backgroundColor: page.backgroundColor,
          fontFamily: page.fontFamily,
        }}
        blocks={page.blocks}
        device="mobile"
        interactive
        onSubmit={(lead) => {
          // Não bloqueia a tela de sucesso caso o envio falhe — o lead é
          // enviado em segundo plano (o visitante já preencheu tudo).
          if (!preview) {
            submitLead(page.slug, lead).catch(() => {});
          }
          setDone(true);
        }}
      />
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-slate-500">
      {children}
    </div>
  );
}
