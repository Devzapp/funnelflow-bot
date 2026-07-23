import ClinicasAI from "@/components/ClinicasAI";
import { FixedPagePixel } from "@/components/FixedPagePixel";
import { Seo } from "@/components/Seo";

// Página fixa /clinicas-ai — trazida do projeto anterior (mesmo endereço).
export default function ClinicasAiPage() {
  return (
    <>
      <Seo
        title="Clínicas com IA — Devzapp"
        description="Automatize o atendimento da sua clínica com inteligência artificial do Devzapp."
      />
      <FixedPagePixel route="clinicas-ai" />
      <ClinicasAI />
    </>
  );
}
