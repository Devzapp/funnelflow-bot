import * as React from "react";
import VlsOficial from "@/components/VlsOficial";
import LeadModal from "@/components/LeadModal";
import { FixedPagePixel } from "@/components/FixedPagePixel";
import { Seo } from "@/components/Seo";

// Página fixa /vsl-oficial — trazida do projeto anterior (tiagotaz/paginas-devzapp),
// preservada no mesmo endereço. O CTA abre o LeadModal (fluxo de WhatsApp).
export default function VslOficialPage() {
  const [modalOpen, setModalOpen] = React.useState(false);
  return (
    <>
      <Seo
        title="VSL Oficial — Devzapp"
        description="Assista e transforme o atendimento da sua clínica com automação e IA."
      />
      <FixedPagePixel route="vsl-oficial" />
      <VlsOficial onCtaClick={() => setModalOpen(true)} />
      <LeadModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
