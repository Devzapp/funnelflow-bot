import { Zap, Clock, RefreshCw, BarChart2, ShieldCheck, Heart } from "lucide-react";
import { motion } from "motion/react";

interface DifferentialItem {
  title: string;
  description: string;
  icon: string;
}

interface DiferenciaisProps {
  sectionLabel?: string;
  title?: string;
  subtitle?: string;
  items?: DifferentialItem[];
}

export default function Diferenciais({ sectionLabel, title, subtitle, items }: DiferenciaisProps) {
  const differentials = items || [
    {
      title: "Atendimento Imediato",
      description: "Nenhum paciente esperando horas por uma resposta.",
      icon: <Zap className="h-6 w-6 text-emerald-600" />,
    },
    {
      title: "Operação 24 Horas",
      description: "Sua clínica continua funcionando mesmo fora do horário.",
      icon: <Clock className="h-6 w-6 text-emerald-600" />,
    },
    {
      title: "Recuperação Inteligente",
      description: "Pacientes esquecidos voltam para o atendimento.",
      icon: <RefreshCw className="h-6 w-6 text-emerald-600" />,
    },
    {
      title: "Crescimento Escalável",
      description: "Atenda mais pessoas sem aumentar a equipe.",
      icon: <BarChart2 className="h-6 w-6 text-emerald-600" />,
    },
    {
      title: "Personalização Total",
      description: "Cada clínica possui sua própria jornada.",
      icon: <ShieldCheck className="h-6 w-6 text-emerald-600" />,
    },
    {
      title: "Fácil Implementação",
      description: "Comece rapidamente sem complicação.",
      icon: <Heart className="h-6 w-6 text-emerald-600" />,
    },
  ];

  return (
    <section className="hidden sm:block bg-white py-12 sm:py-20 border-b border-gray-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Title Block */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            {sectionLabel || "DIFERENCIAIS"}
          </p>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {title || "Uma operação inteligente dentro do WhatsApp da sua clínica."}
          </h2>
          <p className="mt-4 text-base text-gray-500 font-medium">
            {subtitle || "Muito mais do que responder mensagens."}
          </p>
          <div className="mt-4 h-1 w-16 bg-brand-green/20 mx-auto rounded-full" />
        </div>

        {/* 6 Cards Grid */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {differentials.map((item, idx) => {
            let IconComponent = Zap;
            if (item.icon === "Clock") IconComponent = Clock;
            else if (item.icon === "RefreshCw") IconComponent = RefreshCw;
            else if (item.icon === "BarChart2") IconComponent = BarChart2;
            else if (item.icon === "ShieldCheck") IconComponent = ShieldCheck;
            else if (item.icon === "Heart") IconComponent = Heart;

            return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="flex items-start gap-4 p-6.5 rounded-2xl border border-gray-100 bg-white shadow-xs hover:shadow-md transition-all duration-300 hover:border-emerald-100 group"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 transition-colors group-hover:bg-brand-green/10">
                <IconComponent className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="text-left">
                <h3 className="font-display text-base font-bold text-gray-900 transition-colors group-hover:text-emerald-800">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-gray-400 font-medium font-sans">
                  {item.description}
                </p>
              </div>
            </motion.div>
          );
        })}
        </div>

      </div>
    </section>
  );
}
