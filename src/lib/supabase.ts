import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export interface DiagnosisLead {
  name: string;
  phone: string;
  email: string;
  specialty: string;
  score: number;
  lost_revenue: number;
  answers: Record<string, any>;
  origin_page?: string;
}

export async function saveDiagnosisLead(data: DiagnosisLead) {
  if (!isSupabaseConfigured || !supabase) {
    console.warn(
      "Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are not configured. Saving lead data to localStorage as a fallback."
    );
    const fallbackLeads = JSON.parse(localStorage.getItem("devzapp_quiz_leads") || "[]");
    fallbackLeads.push({
      ...data,
      origin_page: data.origin_page || window.location.href,
      created_at: new Date().toISOString(),
      source: "local_storage_fallback"
    });
    localStorage.setItem("devzapp_quiz_leads", JSON.stringify(fallbackLeads));
    return { success: true, mode: "fallback" };
  }

  try {
    const { error } = await supabase.from("pages_quiz_leads").insert([
      {
        name: data.name,
        phone: data.phone,
        email: data.email,
        specialty: data.specialty,
        score: data.score,
        lost_revenue: data.lost_revenue,
        answers: data.answers,
        origin_page: data.origin_page || window.location.href,
        created_at: new Date().toISOString()
      }
    ]);

    if (error) throw error;
    return { success: true, mode: "real_supabase" };
  } catch (err) {
    console.error("Failed to insert lead into Supabase. Backing up to localStorage.", err);
    const fallbackLeads = JSON.parse(localStorage.getItem("devzapp_quiz_leads") || "[]");
    fallbackLeads.push({
      ...data,
      created_at: new Date().toISOString(),
      source: "supabase_error_fallback",
      error_message: err instanceof Error ? err.message : String(err)
    });
    localStorage.setItem("devzapp_quiz_leads", JSON.stringify(fallbackLeads));
    return { success: false, error: err, mode: "error_fallback" };
  }
}

// Fetch all dynamic pages from Supabase (with localStorage fallback)
export async function fetchDynamicPages(): Promise<{ data: any[]; mode: "supabase" | "local" }> {
  if (!isSupabaseConfigured || !supabase) {
    const localPages = JSON.parse(localStorage.getItem("devzapp_custom_pages") || "[]");
    return { data: localPages, mode: "local" };
  }

  try {
    const { data, error } = await supabase
      .from("pages_dynamic")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { data: data || [], mode: "supabase" };
  } catch (err) {
    console.warn("Faltando tabela devzapp_pages no Supabase. Carregando dados do localStorage.", err);
    const localPages = JSON.parse(localStorage.getItem("devzapp_custom_pages") || "[]");
    return { data: localPages, mode: "local" };
  }
}

// Save or Update a dynamic page in Supabase (with localStorage fallback)
export async function saveDynamicPage(page: any): Promise<{ success: boolean; mode: "supabase" | "local"; error?: any }> {
  // Sync locally first so local storage is always up-to-date and reliable
  const localPages = JSON.parse(localStorage.getItem("devzapp_custom_pages") || "[]");
  const existingIdx = localPages.findIndex((p: any) => p.id === page.id || p.slug === page.slug);
  
  const preparedPage = {
    ...page,
    slug: page.slug.replace(/^\/+|\/+$/g, "").trim(),
    created_at: page.created_at || new Date().toISOString()
  };

  if (existingIdx >= 0) {
    localPages[existingIdx] = preparedPage;
  } else {
    localPages.push(preparedPage);
  }
  localStorage.setItem("devzapp_custom_pages", JSON.stringify(localPages));

  if (!isSupabaseConfigured || !supabase) {
    return { success: true, mode: "local" };
  }

  try {
    // Try checking if it exists in Supabase to determine insert vs update
    const { data: existing, error: checkError } = await supabase
      .from("pages_dynamic")
      .select("id")
      .eq("slug", preparedPage.slug)
      .maybeSingle();

    if (checkError) throw checkError;

    let opError;
    if (existing) {
      const { error } = await supabase
        .from("pages_dynamic")
        .update({
          niche: preparedPage.niche,
          target_audience: preparedPage.target_audience,
          prompt: preparedPage.prompt,
          seo_title: preparedPage.seo_title,
          seo_description: preparedPage.seo_description,
          og_title: preparedPage.og_title,
          og_description: preparedPage.og_description,
          og_image: preparedPage.og_image,
          canonical_url: preparedPage.canonical_url,
          landing_title: preparedPage.landing_title,
          landing_subtitle: preparedPage.landing_subtitle,
          landing_cta: preparedPage.landing_cta,
          landing_tag: preparedPage.landing_tag,
          pain_points_section_label: preparedPage.pain_points_section_label,
          pain_points_title: preparedPage.pain_points_title,
          pain_points_subtitle: preparedPage.pain_points_subtitle,
          benefits_section_label: preparedPage.benefits_section_label,
          benefits_title: preparedPage.benefits_title,
          benefits_subtitle: preparedPage.benefits_subtitle,
          landing_pain_points: preparedPage.landing_pain_points,
          landing_benefits: preparedPage.landing_benefits,
          quiz_title: preparedPage.quiz_title,
          quiz_subtitle: preparedPage.quiz_subtitle,
          quiz_questions: preparedPage.quiz_questions,
          automations: preparedPage.automations,
          how_it_works: preparedPage.how_it_works,
          features_highlights: preparedPage.features_highlights,
          differentials: preparedPage.differentials,
          results: preparedPage.results,
          pricing: preparedPage.pricing,
          testimonials: preparedPage.testimonials,
          faq: preparedPage.faq,
          dashboard_showcase: preparedPage.dashboard_showcase,
          footer: preparedPage.footer
        })
        .eq("id", existing.id);
      opError = error;
    } else {
      const { error } = await supabase
        .from("pages_dynamic")
        .insert([preparedPage]);
      opError = error;
    }

    if (opError) throw opError;
    return { success: true, mode: "supabase" };
  } catch (err) {
    console.warn("Falha ao salvar no Supabase. Guardado apenas no cache local.", err);
    return { success: true, mode: "local", error: err };
  }
}

// Delete a dynamic page from Supabase (with localStorage fallback)
export async function deleteDynamicPage(id: string, slug: string): Promise<{ success: boolean; mode: "supabase" | "local" }> {
  const localPages = JSON.parse(localStorage.getItem("devzapp_custom_pages") || "[]");
  const filtered = localPages.filter((p: any) => p.id !== id && p.slug !== slug);
  localStorage.setItem("devzapp_custom_pages", JSON.stringify(filtered));

  if (!isSupabaseConfigured || !supabase) {
    return { success: true, mode: "local" };
  }

  try {
    const { error } = await supabase
      .from("pages_dynamic")
      .delete()
      .or(`id.eq.${id},slug.eq.${slug}`);

    if (error) throw error;
    return { success: true, mode: "supabase" };
  } catch (err) {
    console.warn("Falha ao deletar no Supabase. Removido apenas no cache local.", err);
    return { success: true, mode: "local" };
  }
}
