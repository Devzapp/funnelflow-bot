import { useEffect } from "react";
import Header from "./Header";
import Hero from "./Hero";
import PainPoints from "./PainPoints";
import HowItWorks from "./HowItWorks";
import Benefits from "./Benefits";
import DashboardShowcase from "./DashboardShowcase";
import FeaturesHighlights from "./FeaturesHighlights";
import Diferenciais from "./Diferenciais";
import Resultados from "./Resultados";
import Pricing from "./Pricing";
import Testimonials from "./Testimonials";
import FAQ from "./FAQ";
import Footer from "./Footer";
import { DynamicPage } from "../types";

interface DynamicClinicasLandingProps {
  pageConfig: DynamicPage;
  onCtaClick: () => void;
}

export default function DynamicClinicasLanding({
  pageConfig,
  onCtaClick
}: DynamicClinicasLandingProps) {
  const heroTitle = pageConfig.landing_title || "";
  const heroSubtitle = pageConfig.landing_subtitle || "";
  const landingCtaLabel = pageConfig.landing_cta || "";
  const ctaTextCandidates = [
    landingCtaLabel,
    pageConfig.faq?.cta_label || "",
    pageConfig.footer?.cta_label || ""
  ];
  const normalizedCtaText = ctaTextCandidates.join(" ").toLowerCase();
  const shouldScrollToPricing = normalizedCtaText.includes("escalar")
    && (normalizedCtaText.includes("imobili") || normalizedCtaText.includes("vendas"));

  const handleCtaClick = () => {
    if (shouldScrollToPricing) {
      const pricingSection = document.getElementById("preco-297") || document.getElementById("planos");
      pricingSection?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    onCtaClick();
  };

  const painPoints = (pageConfig.landing_pain_points || []).map((item, index) => ({
    id: `dyn-pain-${index}`,
    title: item.title,
    description: item.description,
    icon: "alert"
  }));

  const benefits = (pageConfig.landing_benefits || []).map((item, index) => ({
    id: `dyn-benefit-${index}`,
    title: item.title,
    description: item.description,
    icon: "calendar"
  }));

  useEffect(() => {
    const title = pageConfig.seo_title || pageConfig.landing_title || `DevZapp | ${pageConfig.niche}`;
    const description = pageConfig.seo_description || pageConfig.landing_subtitle || "";
    const ogTitle = pageConfig.og_title || title;
    const ogDescription = pageConfig.og_description || description;
    const ogImage = pageConfig.og_image || "";
    const canonicalUrl = pageConfig.canonical_url || (typeof window !== "undefined" ? window.location.href : "");

    document.title = title;

    const ensureMeta = (name: string, attr: "name" | "property" = "name") => {
      let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      return el;
    };

    if (description) {
      ensureMeta("description").setAttribute("content", description);
    }

    if (ogTitle) {
      ensureMeta("og:title", "property").setAttribute("content", ogTitle);
    }
    if (ogDescription) {
      ensureMeta("og:description", "property").setAttribute("content", ogDescription);
    }
    if (ogImage) {
      ensureMeta("og:image", "property").setAttribute("content", ogImage);
    }

    if (canonicalUrl) {
      let canonical = document.querySelector("link[rel=\"canonical\"]") as HTMLLinkElement | null;
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.appendChild(canonical);
      }
      canonical.setAttribute("href", canonicalUrl);
    }
  }, [pageConfig]);

  return (
    <>
      <Header onCtaClick={onCtaClick} />
      <main>
        <Hero
          onCtaClick={handleCtaClick}
          tagLabel={pageConfig.landing_tag || `Especial para ${pageConfig.niche}`}
          title={heroTitle}
          subtitle={heroSubtitle}
          ctaLabel={landingCtaLabel || "Quero ver funcionando"}
        />
        <PainPoints
          sectionLabel={pageConfig.pain_points_section_label || "O problema não é a falta de pacientes."}
          title={pageConfig.pain_points_title || `É a quantidade de oportunidades que sua ${pageConfig.niche} perde diariamente.`}
          highlight={pageConfig.pain_points_subtitle || ""}
          items={painPoints}
        />
        <HowItWorks
          sectionLabel={pageConfig.how_it_works?.section_label}
          title={pageConfig.how_it_works?.title}
          subtitle={pageConfig.how_it_works?.subtitle}
          steps={pageConfig.how_it_works?.steps}
        />
        <Benefits
          sectionLabel={pageConfig.benefits_section_label || "BENEFÍCIOS"}
          title={pageConfig.benefits_title || "Mais eficiência para sua equipe. Melhor experiência para seus pacientes."}
          subtitle={pageConfig.benefits_subtitle || "Sua clínica cresce quando o atendimento funciona."}
          items={benefits}
        />
        <FeaturesHighlights
          sectionLabel={pageConfig.features_highlights?.section_label}
          title={pageConfig.features_highlights?.title}
          lead={pageConfig.features_highlights?.lead}
          description={pageConfig.features_highlights?.description}
          bullets={pageConfig.features_highlights?.bullets}
          listLabel={pageConfig.features_highlights?.list_label}
          items={pageConfig.features_highlights?.items}
          summaryLabel={pageConfig.features_highlights?.summary_label}
          summaryValue={pageConfig.features_highlights?.summary_value}
        />
        <DashboardShowcase
          onCtaClick={handleCtaClick}
          sectionLabel={pageConfig.dashboard_showcase?.section_label}
          title={pageConfig.dashboard_showcase?.title}
          description={pageConfig.dashboard_showcase?.description}
          bullets={pageConfig.dashboard_showcase?.bullets}
        />
        <Diferenciais
          sectionLabel={pageConfig.differentials?.section_label}
          title={pageConfig.differentials?.title}
          subtitle={pageConfig.differentials?.subtitle}
          items={pageConfig.differentials?.items}
        />
        <Resultados
          sectionLabel={pageConfig.results?.section_label}
          title={pageConfig.results?.title}
          subtitle={pageConfig.results?.subtitle}
          upsTitle={pageConfig.results?.ups_title}
          upsSubtitle={pageConfig.results?.ups_subtitle}
          ups={pageConfig.results?.ups}
          downsTitle={pageConfig.results?.downs_title}
          downsSubtitle={pageConfig.results?.downs_subtitle}
          downs={pageConfig.results?.downs}
          note={pageConfig.results?.note}
        />
        <Pricing
          onCtaClick={onCtaClick}
          sectionLabel={pageConfig.pricing?.section_label}
          title={pageConfig.pricing?.title}
          subtitle={pageConfig.pricing?.subtitle}
          description={pageConfig.pricing?.description}
          badges={pageConfig.pricing?.badges}
          comparisonLeftLabel={pageConfig.pricing?.comparison_left_label}
          comparisonRightLabel={pageConfig.pricing?.comparison_right_label}
          comparisonRows={pageConfig.pricing?.comparison_rows}
          planLabel={pageConfig.pricing?.plan_label}
          planName={pageConfig.pricing?.plan_name}
          planDescription={pageConfig.pricing?.plan_description}
          planPrice={pageConfig.pricing?.plan_price}
          planPriceSuffix={pageConfig.pricing?.plan_price_suffix}
          planBadge={pageConfig.pricing?.plan_badge}
          planFeatures={pageConfig.pricing?.plan_features}
          trialLabel={pageConfig.pricing?.trial_label}
          trialNote={pageConfig.pricing?.trial_note}
          ctaLabel={pageConfig.pricing?.cta_label}
          ctaUrl={pageConfig.pricing?.cta_url}
          includedLabel={pageConfig.pricing?.included_label}
          includedTitle={pageConfig.pricing?.included_title}
          includedSubtitle={pageConfig.pricing?.included_subtitle}
          includedItems={pageConfig.pricing?.included_items}
          guaranteeTitle={pageConfig.pricing?.guarantee_title}
          guaranteeText={pageConfig.pricing?.guarantee_text}
        />
        <Testimonials
          sectionLabel={pageConfig.testimonials?.section_label}
          title={pageConfig.testimonials?.title}
          subtitle={pageConfig.testimonials?.subtitle}
          badges={pageConfig.testimonials?.badges}
          items={pageConfig.testimonials?.items}
        />
        <FAQ
          onCtaClick={handleCtaClick}
          sectionLabel={pageConfig.faq?.section_label}
          title={pageConfig.faq?.title}
          items={pageConfig.faq?.items}
          ctaLabel={pageConfig.faq?.cta_label}
        />
      </main>
      <Footer
        onCtaClick={handleCtaClick}
        title={pageConfig.footer?.title}
        subtitle={pageConfig.footer?.subtitle}
        ctaLabel={pageConfig.footer?.cta_label}
        note={pageConfig.footer?.note}
        socialText={pageConfig.footer?.social_text}
        copyright={pageConfig.footer?.copyright}
        showImage={false}
      />
    </>
  );
}
