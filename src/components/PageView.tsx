import * as React from "react";
import type { Block } from "@/lib/blocks";

// Renderer único usado no canvas do construtor E na página pública (/p/:slug).
// Isso garante WYSIWYG: o que você monta é exatamente o que o visitante vê.

export type PageMeta = {
  title?: string | null;
  primaryColor?: string;
  backgroundColor?: string;
  fontFamily?: string;
};

export type LeadInput = { name: string; email: string; phone: string };
type FieldKey = keyof LeadInput;
const EMPTY_LEAD: LeadInput = { name: "", email: "", phone: "" };

function maskPhone(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function PageView({
  page,
  blocks,
  device = "mobile",
  interactive = false,
  loading = false,
  onSubmit,
}: {
  page: PageMeta;
  blocks: Block[];
  device?: "desktop" | "mobile";
  interactive?: boolean;
  loading?: boolean;
  onSubmit?: (lead: LeadInput) => void;
}) {
  const [values, setValues] = React.useState<LeadInput>(EMPTY_LEAD);
  const setValue = (k: FieldKey, v: string) => setValues((prev) => ({ ...prev, [k]: v }));
  const primary = page.primaryColor || "#4f46e5";
  const bg = page.backgroundColor || "#ffffff";
  const dark = isDark(bg);

  const active = blocks.filter((b) => b.isActive);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!interactive) return;
    onSubmit?.({ ...values, phone: values.phone.replace(/\D/g, "") });
  }

  return (
    <div
      className="flex min-h-full w-full justify-center px-4 py-10"
      style={{ background: bg, fontFamily: page.fontFamily || "Inter" }}
    >
      <form onSubmit={handleSubmit} className="w-full space-y-4" style={{ maxWidth: device === "desktop" ? 560 : 380 }}>
        {active.map((b) => (
          <BlockRender
            key={b.id}
            block={b}
            primary={primary}
            dark={dark}
            values={values}
            setValue={setValue}
            interactive={interactive}
            loading={loading}
          />
        ))}
      </form>
    </div>
  );
}

/** Renderiza um único bloco (usado pelo canvas do construtor). Não interativo. */
export function PageBlockPreview({ block, page }: { block: Block; page: PageMeta }) {
  const primary = page.primaryColor || "#4f46e5";
  const dark = isDark(page.backgroundColor || "#ffffff");
  return (
    <BlockRender
      block={block}
      primary={primary}
      dark={dark}
      values={EMPTY_LEAD}
      setValue={() => {}}
      interactive={false}
      loading={false}
    />
  );
}

function BlockRender({
  block,
  primary,
  dark,
  values,
  setValue,
  interactive,
  loading,
}: {
  block: Block;
  primary: string;
  dark: boolean;
  values: LeadInput;
  setValue: (k: FieldKey, v: string) => void;
  interactive: boolean;
  loading: boolean;
}) {
  const c = block.contentJson || {};
  const s = block.styleJson || {};
  const align = (s.textAlign || "center") as any;

  switch (block.type) {
    case "logo":
      return (
        <div style={{ textAlign: (s.align as any) || "center" }}>
          {c.url ? (
            <img src={c.url} alt={c.alt || "logo"} style={{ height: s.height || "44px", display: "inline-block" }} />
          ) : (
            <div className="inline-flex h-11 items-center rounded-lg px-4 text-sm font-bold text-white" style={{ background: primary }}>
              LOGO
            </div>
          )}
        </div>
      );
    case "image":
      return c.url ? (
        <img src={c.url} alt={c.alt || ""} className="w-full" style={{ borderRadius: s.radius || "12px" }} />
      ) : (
        <div
          className="flex h-40 items-center justify-center rounded-xl border border-dashed text-xs"
          style={{ borderColor: dark ? "#334155" : "#cbd5e1", color: dark ? "#64748b" : "#94a3b8" }}
        >
          Imagem
        </div>
      );
    case "video":
      return c.url ? (
        <div className="aspect-video w-full overflow-hidden rounded-xl">
          <iframe src={toEmbed(c.url)} className="h-full w-full" allowFullScreen title="video" />
        </div>
      ) : (
        <div
          className="flex aspect-video items-center justify-center rounded-xl border border-dashed text-xs"
          style={{ borderColor: dark ? "#334155" : "#cbd5e1", color: dark ? "#64748b" : "#94a3b8" }}
        >
          Vídeo
        </div>
      );
    case "headline":
      return (
        <h1
          style={{
            fontSize: s.fontSize || "32px",
            fontWeight: (s.fontWeight as any) || 800,
            textAlign: align,
            color: s.color || (dark ? "#ffffff" : "#0f172a"),
            lineHeight: 1.15,
          }}
        >
          {c.text}
        </h1>
      );
    case "subheadline":
      return (
        <p style={{ fontSize: s.fontSize || "18px", textAlign: align, color: s.color || (dark ? "#94a3b8" : "#64748b") }}>
          {c.text}
        </p>
      );
    case "text":
      return (
        <p style={{ fontSize: s.fontSize || "16px", textAlign: align, color: s.color || (dark ? "#cbd5e1" : "#475569") }}>
          {c.text}
        </p>
      );
    case "benefits":
      return (
        <ul className="mx-auto max-w-sm space-y-2">
          {(c.items || []).map((it: string, i: number) => (
            <li key={i} className="flex items-start gap-2 text-sm" style={{ color: s.color || (dark ? "#cbd5e1" : "#334155") }}>
              <span
                className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full text-white"
                style={{ background: primary }}
              >
                ✓
              </span>
              <span>{it}</span>
            </li>
          ))}
        </ul>
      );
    case "testimonial":
      return (
        <blockquote
          className="rounded-xl border p-4 text-sm italic"
          style={{
            borderColor: dark ? "#1e293b" : "#e2e8f0",
            background: dark ? "rgba(255,255,255,0.03)" : "#f8fafc",
            color: dark ? "#cbd5e1" : "#334155",
          }}
        >
          &ldquo;{c.text}&rdquo;
          <footer className="mt-2 text-xs not-italic opacity-70">— {c.author}</footer>
        </blockquote>
      );
    case "countdown":
      return <Countdown minutes={Number(c.minutes) || 15} label={c.label} primary={primary} dark={dark} live={interactive} />;
    case "name":
      return (
        <Field
          label={c.label}
          placeholder={c.placeholder || "Nome completo"}
          value={values.name}
          onChange={(v) => setValue("name", v)}
          required={!!c.required && interactive}
          dark={dark}
          type="text"
          autoComplete="name"
        />
      );
    case "email":
      return (
        <Field
          label={c.label}
          placeholder={c.placeholder || "voce@email.com"}
          value={values.email}
          onChange={(v) => setValue("email", v)}
          required={!!c.required && interactive}
          dark={dark}
          type="email"
          autoComplete="email"
        />
      );
    case "phone":
      return (
        <Field
          label={c.label}
          placeholder={c.placeholder || "(11) 99999-9999"}
          value={values.phone}
          onChange={(v) => setValue("phone", maskPhone(v))}
          required={!!c.required && interactive}
          dark={dark}
          type="tel"
          autoComplete="tel"
        />
      );
    case "button": {
      const sizeH = s.size === "sm" ? 40 : s.size === "md" ? 48 : 56;
      const justify = s.align === "left" ? "flex-start" : s.align === "right" ? "flex-end" : "center";
      const label = loading ? "Enviando..." : c.text || "Continuar";
      const commonStyle: React.CSSProperties = {
        height: sizeH,
        borderRadius: s.radius || "10px",
        background: primary,
      };
      // Se tem href e não há captura de telefone, vira link; senão é submit do form.
      const isLink = !!c.href && interactive;
      return (
        <div style={{ display: "flex", justifyContent: justify }}>
          {isLink ? (
            <a
              href={c.href}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center font-semibold text-white transition-transform active:scale-[0.99]"
              style={commonStyle}
            >
              {label}
            </a>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="w-full font-semibold text-white transition-transform active:scale-[0.99] disabled:opacity-60"
              style={commonStyle}
            >
              {label}
            </button>
          )}
        </div>
      );
    }
    case "consent":
      return (
        <label
          className="flex items-start justify-center gap-2 text-center"
          style={{ fontSize: s.fontSize || "12px", color: s.color || (dark ? "#64748b" : "#94a3b8") }}
        >
          <input type="checkbox" required={!!c.required && interactive} className="mt-0.5" />
          <span>{c.text}</span>
        </label>
      );
    case "faq":
      return (
        <div className="space-y-2">
          {parseFaq(c.items).map((it, i) => (
            <details
              key={i}
              className="rounded-lg border p-3 text-sm"
              style={{ borderColor: dark ? "#1e293b" : "#e2e8f0", color: dark ? "#cbd5e1" : "#334155" }}
            >
              <summary className="cursor-pointer font-medium">{it.q}</summary>
              <p className="mt-1 opacity-80">{it.a}</p>
            </details>
          ))}
        </div>
      );
    case "footer":
      return (
        <p style={{ fontSize: s.fontSize || "12px", textAlign: align, color: s.color || (dark ? "#64748b" : "#94a3b8") }}>
          {c.text}
        </p>
      );
    default:
      return null;
  }
}

function Field({
  label,
  placeholder,
  value,
  onChange,
  required,
  dark,
  type,
  autoComplete,
}: {
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  required: boolean;
  dark: boolean;
  type: "text" | "email" | "tel";
  autoComplete: string;
}) {
  return (
    <div>
      {label && (
        <label className="mb-1 block text-sm font-medium" style={{ color: dark ? "#cbd5e1" : "#334155" }}>
          {label}
        </label>
      )}
      <input
        type={type}
        inputMode={type === "tel" ? "tel" : type === "email" ? "email" : "text"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-xl border px-4 text-base outline-none"
        style={{
          borderColor: dark ? "#334155" : "#cbd5e1",
          background: dark ? "rgba(255,255,255,0.05)" : "#fff",
          color: dark ? "#fff" : "#0f172a",
        }}
      />
    </div>
  );
}

function Countdown({
  minutes,
  label,
  primary,
  dark,
  live,
}: {
  minutes: number;
  label?: string;
  primary: string;
  dark: boolean;
  live: boolean;
}) {
  const [left, setLeft] = React.useState(minutes * 60);
  React.useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setLeft((v) => (v > 0 ? v - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [live]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return (
    <div className="text-center">
      {label && (
        <div className="mb-1 text-xs" style={{ color: dark ? "#94a3b8" : "#64748b" }}>
          {label}
        </div>
      )}
      <div className="inline-flex gap-1 text-2xl font-bold tabular-nums text-white">
        <span className="rounded-md px-3 py-1" style={{ background: primary }}>{mm}</span>
        <span className="px-1" style={{ color: primary }}>:</span>
        <span className="rounded-md px-3 py-1" style={{ background: primary }}>{ss}</span>
      </div>
    </div>
  );
}

function parseFaq(items: any): { q: string; a: string }[] {
  if (Array.isArray(items)) {
    if (items.length && typeof items[0] === "object") return items;
    return (items as string[]).map((line) => {
      const [q, a] = String(line).split("|");
      return { q: (q || "").trim(), a: (a || "").trim() };
    });
  }
  return [];
}

function toEmbed(url: string): string {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  return url;
}

function isDark(hex: string): boolean {
  const m = hex.replace("#", "");
  if (m.length < 6) return false;
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 140;
}
