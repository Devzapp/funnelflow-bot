import { motion } from "motion/react";
import { Check, X, Shield, ArrowRight, HelpCircle } from "lucide-react";

interface PricingProps {
  onCtaClick: () => void;
  sectionLabel?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  badges?: string[];
  comparisonLeftLabel?: string;
  comparisonRightLabel?: string;
  comparisonRows?: Array<{ sem: string; com: string }>;
  planLabel?: string;
  planName?: string;
  planDescription?: string;
  planPrice?: string;
  planPriceSuffix?: string;
  planBadge?: string;
  planFeatures?: string[];
  trialLabel?: string;
  trialNote?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  includedLabel?: string;
  includedTitle?: string;
  includedSubtitle?: string;
  includedItems?: string[];
  guaranteeTitle?: string;
  guaranteeText?: string;
}

export default function Pricing({
  onCtaClick,
  sectionLabel,
  title,
  subtitle,
  description,
  badges,
  comparisonLeftLabel,
  comparisonRightLabel,
  comparisonRows,
  planLabel,
  planName,
  planDescription,
  planPrice,
  planPriceSuffix,
  planBadge,
  planFeatures,
  trialLabel,
  trialNote,
  ctaLabel,
  ctaUrl,
  includedLabel,
  includedTitle,
  includedSubtitle,
  includedItems,
  guaranteeTitle,
  guaranteeText
}: PricingProps) {
  const handlePurchaseClick = () => {
    if (typeof window !== "undefined" && (window as any).fbq) {
      try {
        (window as any).fbq("track", "InitiateCheckout", {
          content_name: "DevFunil Clínica",
          value: 297.0,
          currency: "BRL"
        });
      } catch (err) {
        console.error("Meta Pixel Tracking Error:", err);
      }
    }
  };

  const comparisonData = comparisonRows || [
    {
      sem: "Mensagens esquecidas",
      com: "Atendimento imediato",
    },
    {
      sem: "Pacientes sem resposta",
      com: "Atendimento 24h",
    },
    {
      sem: "Faltas em consultas",
      com: "Lembretes automáticos",
    },
    {
      sem: "Equipe sobrecarregada",
      com: "Processos automatizados",
    },
    {
      sem: "Oportunidades perdidas",
      com: "Recuperação automática",
    },
  ];

  const planFeaturesList = planFeatures || [
    "Atendimento automático 24h",
    "Confirmação de consultas",
    "Lembretes inteligentes",
    "Recuperação de pacientes",
    "Reativação de contatos antigos",
    "Fluxos personalizados",
    "Atendimento pelo WhatsApp",
    "Suporte especializado",
    "Treinamentos inclusos",
    "Templates prontos para clínicas",
  ];

  const whatsIncluded = includedItems || [
    "Recuperação automática de pacientes",
    "Confirmações e lembretes",
    "Reagendamento automatizado",
    "Atendimento fora do horário comercial",
    "Organização da jornada do paciente",
    "Fluxos prontos para clínicas",
    "Acompanhamento de oportunidades",
    "Treinamento completo",
    "Suporte especializado",
  ];

  return (
    <section id="planos" className="bg-[#FAFBFD] pt-12 pb-6 sm:pt-20 sm:pb-12 border-b border-gray-100 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* BLOCK 1: Emotional Pre-Header Block */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-bold text-rose-600 uppercase tracking-widest">
            {sectionLabel || "ANÁLISE DE IMPACTO"}
          </p>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl leading-tight">
            {title || "Quanto custa perder pacientes todos os meses?"}
          </h2>
          <p className="mt-4 text-base font-bold text-gray-700 max-w-2xl mx-auto leading-relaxed">
            {subtitle || "Um único paciente perdido pode valer muito mais do que o investimento anual na ferramenta."}
          </p>
          <p className="mt-3 text-sm text-gray-500 leading-relaxed font-medium max-w-xl mx-auto">
            {description || "Enquanto algumas clínicas ainda tentam organizar tudo manualmente, outras automatizam atendimentos, confirmações e acompanhamentos diariamente."}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {(badges || ["📈 Mais consultas", "📉 Menos faltas", "⚡ Mais produtividade", "🌱 Mais crescimento"]).map((badge, idx) => (
              <span key={idx} className="rounded-full bg-emerald-50 text-emerald-800 px-4 py-1.5 text-xs font-bold border border-emerald-100">
                {badge}
              </span>
            ))}
          </div>
        </div>

        {/* BLOCK 2: Visual Comparison Section */}
        <div className="max-w-3xl mx-auto mb-24">
          <h3 className="text-center font-display text-lg font-bold text-gray-900 mb-6 uppercase tracking-wider">
            Comparação Visual
          </h3>
          <div className="overflow-hidden rounded-2xl border border-gray-150 bg-white shadow-xs">
            <div className="grid grid-cols-2 bg-gray-50 border-b border-gray-150 text-center font-display font-bold text-sm text-gray-800">
              <div className="py-4 border-r border-gray-150 text-rose-700 bg-rose-50/50">
                {comparisonLeftLabel || "Sem DevFunil"}
              </div>
              <div className="py-4 text-emerald-800 bg-emerald-50/40">
                {comparisonRightLabel || "Com DevFunil"}
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {comparisonData.map((row, idx) => (
                <div key={idx} className="grid grid-cols-2 text-center text-xs sm:text-sm font-medium">
                  {/* Sem DevFunil Side */}
                  <div className="py-3.5 px-4 text-gray-500 border-r border-gray-150 flex items-center justify-center gap-2">
                    <X className="h-4 w-4 text-rose-500 shrink-0" />
                    <span>{row.sem}</span>
                  </div>
                  {/* Com DevFunil Side */}
                  <div className="py-3.5 px-4 text-gray-900 font-bold flex items-center justify-center gap-2 bg-emerald-50/10">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0" strokeWidth={3} />
                    <span>{row.com}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BLOCK 3: Premium Pricing Card Section */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
            {planName ? `Transforme seu WhatsApp com ${planName}` : "Transforme seu WhatsApp em uma central inteligente de atendimento"}
          </h2>
          <p className="mt-3 text-sm text-gray-500 font-semibold max-w-2xl mx-auto">
            {planDescription || "Menos faltas. Mais consultas. Mais pacientes acompanhados."}
          </p>
          <p className="mt-2 text-xs font-bold text-brand-green uppercase tracking-wide">
            Tudo isso por menos do que o custo de uma diária de recepcionista.
          </p>

          {/* Emotional value proposition banner (copied and integrated here) */}
          <div className="mt-8 max-w-2xl mx-auto bg-emerald-50/70 border border-emerald-100 p-6 sm:p-7 rounded-2xl text-left shadow-xs">
              <h4 className="font-display text-base font-extrabold text-emerald-950">
                {title || "Sua clínica já possui pacientes."}
              </h4>
              <p className="mt-1.5 text-xs text-emerald-800 font-medium leading-relaxed">
                {subtitle || "O que falta é garantir que o paciente de fato consiga comparecer à consulta, fazer os follow-ups automáticos corretos e manter um contato inteligente com as pessoas que já passaram pela sua clínica."}
              </p>
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-emerald-100/50 pt-4 gap-3">
              <span className="text-xs font-bold text-emerald-900">Investimento inteligente direcionado:</span>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-emerald-100 shadow-3xs">
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold text-brand-green">R$</span>
                  <span className="text-2xl font-black text-brand-green">297</span>
                  <span className="text-xs text-gray-500 font-bold">/mês</span>
                </div>
                <span className="text-[10.5px] text-emerald-800 font-bold sm:ml-2">
                  — Assinatura recorrente mensal (menos do que o valor de uma única consulta perdida).
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Plan Card and What's Included side-by-side */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch max-w-5xl mx-auto mb-12">
          
          {/* Card Premium */}
          <div className="relative flex flex-col justify-between rounded-3xl border-2 border-emerald-500 bg-white p-8 shadow-xl lg:col-span-6 overflow-hidden">
            <div className="absolute top-0 right-0 rounded-bl-xl bg-brand-green px-4 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
              PREMIUM
            </div>
            
            <div className="text-left">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                {planLabel || "PLANO COMPLETO"}
              </p>
              <h4 className="font-display mt-1 text-2xl font-black text-gray-900">
                {planName || "DevFunil Clínica"}
              </h4>
              <p className="mt-2 text-xs text-gray-500 leading-relaxed font-semibold">
                {planDescription || "Tudo que sua clínica precisa para organizar o fluxo de conversas e converter em consultas."}
              </p>

              {/* Price */}
              <div
                id="preco-297"
                className="mt-6 flex flex-col gap-1 bg-emerald-50/40 p-4.5 rounded-2xl border border-emerald-100/50"
              >
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-brand-green">R$</span>
                  <span className="text-5xl font-black tracking-tight text-brand-green">297</span>
                  <span className="text-sm font-semibold text-gray-500">/mês</span>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider text-left block">
                  🔄 Assinatura recorrente mensal
                </span>
              </div>

              {/* Checklist */}
              <div className="mt-8 flex flex-col gap-3.5">
                {planFeaturesList.map((feat) => (
                  <div key={feat} className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-brand-green shrink-0" strokeWidth={3} />
                    <span className="text-xs font-bold text-gray-800">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Trial & Button Pack */}
            <div className="mt-9 pt-6 border-t border-gray-100">
              <div className="text-center mb-4">
                <span className="inline-block bg-emerald-100/60 text-emerald-900 font-black text-[10.5px] px-3.5 py-1 rounded-full uppercase tracking-wider">
                  Acesso imediato
                </span>
                <p className="mt-1 text-[10px] text-gray-500 font-medium font-sans">
                  Ativação em minutos após a compra.
                </p>
              </div>

               <a
                href="https://checkout.devzapp.com.br/subscribe/webhook"
                target="_blank"
                rel="noopener noreferrer"
                onClick={handlePurchaseClick}
                className="w-full justify-center group flex items-center gap-2 rounded-2xl bg-brand-green hover:bg-brand-green-dark text-white font-bold py-4.5 text-sm uppercase tracking-wider transition-all duration-300 hover:-translate-y-0.5 shadow-md hover:shadow-brand-green/30 text-center"
              >
                ADQUIRIR AGORA
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>

          {/* What's Included Section */}
          <div className="rounded-3xl border border-gray-150 bg-white p-8 shadow-xs lg:col-span-6 flex flex-col justify-between text-left">
            <div>
              <p className="text-xs font-bold text-emerald-800 uppercase tracking-widest">
                {includedLabel || "O QUE ESTÁ INCLUSO"}
              </p>
              <h4 className="font-display mt-1 text-xl font-extrabold text-gray-900">
                {includedTitle || "Atendimento inteligente para sua clínica"}
              </h4>
              <p className="mt-3 text-xs text-gray-500 font-medium leading-relaxed mb-6">
                {includedSubtitle || "Todos os fluxos, suporte, e ferramentas incluídos de forma definitiva no seu plano mensal. Sem taxas de setup ocultas."}
              </p>

              {/* Grid of included list items */}
              <div className="grid grid-cols-1 gap-4">
                {whatsIncluded.map((item) => (
                  <div key={item} className="flex items-center gap-3 border-b border-gray-50 pb-2.5">
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </div>
                    <span className="text-xs font-semibold text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 bg-[#075e54]/5 rounded-2xl p-4 flex items-start gap-3 border border-emerald-900/5">
              <Shield className="h-5 w-5 text-[#075e54] shrink-0 mt-0.5" />
              <div>
                <h5 className="text-[11px] font-bold text-[#075e54] uppercase tracking-wider">
                  {guaranteeTitle || "Garantia total"}
                </h5>
                <p className="text-[10px] text-gray-600 mt-1 font-medium leading-normal">
                  {guaranteeText || "Sem contrato de fidelidade e sem burocracia para cancelamento. O controle está sempre com você."}
                </p>
              </div>
            </div>
          </div>

        </div>



      </div>
    </section>
  );
}
