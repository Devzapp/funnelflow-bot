import { ArrowUpRight, ArrowDownRight, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

interface ResultadosProps {
  sectionLabel?: string;
  title?: string;
  subtitle?: string;
  upsTitle?: string;
  upsSubtitle?: string;
  ups?: string[];
  downsTitle?: string;
  downsSubtitle?: string;
  downs?: string[];
  note?: string;
}

export default function Resultados({
  sectionLabel,
  title,
  subtitle,
  upsTitle,
  upsSubtitle,
  ups: customUps,
  downsTitle,
  downsSubtitle,
  downs: customDowns,
  note
}: ResultadosProps) {
  const ups = customUps || [
    "Mais consultas agendadas",
    "Mais pacientes atendidos",
    "Mais conversões",
    "Mais produtividade da equipe",
    "Mais faturamento",
  ];

  const downs = customDowns || [
    "Menos faltas",
    "Menos retrabalho",
    "Menos oportunidades perdidas",
  ];

  return (
    <section className="bg-gradient-to-b from-[#FAFBFD] to-white py-12 sm:py-20 border-b border-gray-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Title Block */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            {sectionLabel || "RESULTADOS"}
          </p>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {title || "O que acontece quando sua clínica para de perder oportunidades?"}
          </h2>
          <p className="mt-4 text-base font-bold text-gray-500">
            {subtitle || "Mais organização. Mais produtividade. Mais crescimento."}
          </p>
          <div className="mt-4 h-1 w-16 bg-brand-green/20 mx-auto rounded-full" />
        </div>

        {/* Visual Split columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto items-stretch">
          
          {/* Green items side (UP) */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-emerald-100 bg-emerald-50/20 p-8 flex flex-col text-left justify-between"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 mb-6">
                <ArrowUpRight className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <h3 className="font-display text-xl font-extrabold text-emerald-900">
                {upsTitle || "Fatores de Crescimento"}
              </h3>
              <p className="mt-2 text-xs text-emerald-700/80 font-medium">
                {upsSubtitle || "Indicadores diretos que elevam os resultados diários da clínica."}
              </p>

              <div className="mt-6 flex flex-col gap-3.5">
                {ups.map((up) => (
                  <div key={up} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      ↑
                    </span>
                    <span className="text-sm font-bold text-emerald-950">
                      {up}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Rose items side (DOWN) */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-rose-100 bg-rose-50/20 p-8 flex flex-col text-left justify-between"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-rose-800 mb-6">
                <ArrowDownRight className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <h3 className="font-display text-xl font-extrabold text-rose-900">
                {downsTitle || "Fatores de Redução"}
              </h3>
              <p className="mt-2 text-xs text-rose-700/80 font-medium">
                {downsSubtitle || "Vazamentos operacionais e financeiros estancados de forma definitiva."}
              </p>

              <div className="mt-6 flex flex-col gap-3.5">
                {downs.map((down) => (
                  <div key={down} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">
                      ↓
                    </span>
                    <span className="text-sm font-bold text-rose-950">
                      {down}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Ambient indicator card */}
            <div className="mt-8 rounded-xl bg-amber-50 border border-amber-200/50 p-4 shrink-0 flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-amber-600" />
              <span className="text-xs font-semibold text-amber-800 leading-snug">
                {note || "Sua recepção passa a focar na qualidade de acolhimento e humanização, não no telefone."}
              </span>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
