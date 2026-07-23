import * as React from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import PainPoints from "@/components/PainPoints";
import HowItWorks from "@/components/HowItWorks";
import Benefits from "@/components/Benefits";
import DashboardShowcase from "@/components/DashboardShowcase";
import FeaturesHighlights from "@/components/FeaturesHighlights";
import Diferenciais from "@/components/Diferenciais";
import Resultados from "@/components/Resultados";
import Pricing from "@/components/Pricing";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import LeadModal from "@/components/LeadModal";
import { FixedPagePixel } from "@/components/FixedPagePixel";
import { Seo } from "@/components/Seo";

// Página fixa /clinicas — landing principal de clínicas trazida do projeto
// anterior (tiagotaz/paginas-devzapp). Fica em /clinicas para não conflitar
// com a home atual do funnelflow ("/").
export default function ClinicasHome() {
  const [modalOpen, setModalOpen] = React.useState(false);
  const open = () => setModalOpen(true);
  return (
    <div className="relative min-h-screen bg-white">
      <Seo
        title="Devzapp para Clínicas — Automação e IA no atendimento"
        description="Capte, qualifique e atenda pacientes automaticamente com o Devzapp. Menos no-show, mais agendamentos."
      />
      <FixedPagePixel route="clinicas" />
      <Header onCtaClick={open} />
      <main>
        <Hero onCtaClick={open} />
        <PainPoints />
        <HowItWorks />
        <Benefits />
        <FeaturesHighlights />
        <DashboardShowcase onCtaClick={open} />
        <Diferenciais />
        <Resultados />
        <Pricing onCtaClick={open} />
        <Testimonials />
        <FAQ onCtaClick={open} />
      </main>
      <Footer onCtaClick={open} />
      <LeadModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
