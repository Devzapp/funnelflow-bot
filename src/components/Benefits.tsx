import { CalendarCheck, MinusCircle, Clock, Users, RefreshCw, Heart } from "lucide-react";
import { BenefitItem } from "../types";
import { motion } from "motion/react";

interface BenefitsProps {
  sectionLabel?: string;
  title?: string;
  subtitle?: string;
  items?: BenefitItem[];
}

export default function Benefits({ sectionLabel, title, subtitle, items }: BenefitsProps) {
  const benefits = items || [
    {
      id: "more-appointments",
      title: "Mais consultas agendadas",
      description: "Transforme mais conversas em pacientes.",
      icon: "calendar",
    },
    {
      id: "less-noshows",
      title: "Menos faltas",
      description: "Lembretes e confirmações reduzem ausências.",
      icon: "minus",
    },
    {
      id: "24h-handling",
      title: "Atendimento 24 horas",
      description: "Pacientes recebem atenção mesmo fora do expediente.",
      icon: "clock",
    },
    {
      id: "more-productivity",
      title: "Mais produtividade",
      description: "Sua equipe foca no atendimento, não em tarefas repetitivas.",
      icon: "users",
    },
    {
      id: "automatic-recovery",
      title: "Recuperação automática",
      description: "Pacientes que desapareceram voltam para o funil.",
      icon: "recover",
    },
    {
      id: "better-experience",
      title: "Melhor experiência",
      description: "Respostas rápidas geram mais confiança.",
      icon: "heart",
    },
  ];

  const getIcon = (icon: string) => {
    switch (icon) {
      case "calendar":
        return <CalendarCheck className="h-5 w-5 text-emerald-600" />;
      case "minus":
        return <MinusCircle className="h-5 w-5 text-emerald-600" />;
      case "clock":
        return <Clock className="h-5 w-5 text-emerald-600" />;
      case "users":
        return <Users className="h-5 w-5 text-emerald-600" />;
      case "recover":
        return <RefreshCw className="h-5 w-5 text-emerald-600" />;
      case "heart":
        return <Heart className="h-5 w-5 text-emerald-600 fill-emerald-600/10" />;
      default:
        return <CalendarCheck className="h-5 w-5 text-emerald-600" />;
    }
  };

  return (
    <section id="beneficios" className="hidden sm:block bg-[#FAFBFD] py-12 sm:py-20 border-b border-gray-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <p className="text-xs font-bold text-brand-green uppercase tracking-widest">
            {sectionLabel || "BENEFÍCIOS"}
          </p>
          <h2 className="font-display mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 leading-tight">
            {title || "Mais eficiência para sua equipe. Melhor experiência para seus pacientes."}
          </h2>
          <p className="mt-3 text-sm text-gray-500 font-medium">
            {subtitle || "Sua clínica cresce quando o atendimento funciona."}
          </p>
          <div className="mt-4 h-1 w-16 bg-brand-green/20 mx-auto rounded-full" />
        </div>

        {/* Benefits Horizontal Grid list with modern badges */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, idx) => (
            <motion.div
              key={benefit.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: idx * 0.1, ease: "easeOut" }}
              className="flex flex-col items-center text-center rounded-2xl bg-white p-7 border border-gray-100 shadow-xs hover:shadow-md transition-all duration-300 hover:border-emerald-100"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50">
                {getIcon(benefit.icon)}
              </div>
              <h3 className="font-display text-base font-bold text-gray-900">
                {benefit.title}
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-gray-500 font-medium font-sans">
                {benefit.description}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
