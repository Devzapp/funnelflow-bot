import { motion } from "motion/react";
import { Check } from "lucide-react";
import { useState, useEffect } from "react";

interface FeatureHighlightItem {
  title: string;
  subtitle: string;
  badge: string;
  status: string;
}

interface FeaturesHighlightsProps {
  sectionLabel?: string;
  title?: string;
  lead?: string;
  description?: string;
  bullets?: string[];
  listLabel?: string;
  items?: FeatureHighlightItem[];
  summaryLabel?: string;
  summaryValue?: string;
}

export default function FeaturesHighlights({
  sectionLabel,
  title,
  lead,
  description,
  bullets,
  listLabel,
  items,
  summaryLabel,
  summaryValue
}: FeaturesHighlightsProps) {
  const [recoveredCount, setRecoveredCount] = useState(42);
  const resolvedBullets = bullets && bullets.length > 0 ? bullets : [
    "Recupera pacientes que sumiram",
    "Reativa contatos antigos",
    "Reduz oportunidades perdidas",
    "Aumenta aproveitamento"
  ];
  const resolvedSummaryValue = summaryValue || `+${recoveredCount} pacientes`;

  useEffect(() => {
    const interval = setInterval(() => {
      setRecoveredCount((prev) => prev + (Math.random() > 0.6 ? 1 : 0));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="bg-white py-12 sm:py-20 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16"
        >
          {/* Left side: copy */}
          <div className="flex flex-col text-left lg:col-span-6">
            <p className="text-xs font-bold text-rose-600 uppercase tracking-widest mb-3">
              {sectionLabel || "RECUPERAÇÃO DE PACIENTES"}
            </p>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl leading-tight">
              {title || "Quantos pacientes sua clínica deixou de atender nos últimos 30 dias?"}
            </h2>
            <p className="mt-4 text-base font-bold text-gray-800">
              {lead || "A maioria das clínicas não perde pacientes para concorrentes. Perde para a falta de acompanhamento."}
            </p>
            <p className="mt-3 text-sm text-gray-500 leading-relaxed font-medium">
              {description || "O DevFunil identifica pacientes que não responderam, abandonaram o atendimento ou esqueceram de concluir o agendamento. E inicia automaticamente novas tentativas de contato."}
            </p>

            {/* Bullet list */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {resolvedBullets.map((bullet, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </div>
                  <span className="text-sm font-bold text-gray-800">{bullet}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right side removed per request */}
        </motion.div>

      </div>
    </section>
  );
}
