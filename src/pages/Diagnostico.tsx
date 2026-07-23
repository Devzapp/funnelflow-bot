import * as React from "react";
import { useNavigate } from "react-router-dom";
import ClinicaDiagnostico from "@/components/ClinicaDiagnostico";
import LeadModal from "@/components/LeadModal";
import { FixedPagePixel } from "@/components/FixedPagePixel";
import { Seo } from "@/components/Seo";

// Página fixa /diagnostico — quiz de diagnóstico trazido do projeto anterior.
// Salva os leads via lib/supabase (quiz_leads) com fallback em localStorage.
export default function Diagnostico() {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = React.useState(false);
  return (
    <>
      <Seo
        title="Diagnóstico da sua Clínica — Devzapp"
        description="Faça o diagnóstico gratuito e descubra quanto sua clínica perde sem automação."
      />
      <FixedPagePixel route="diagnostico" />
      <ClinicaDiagnostico onCtaClick={() => setModalOpen(true)} onNavigateHome={() => navigate("/clinicas")} />
      <LeadModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
