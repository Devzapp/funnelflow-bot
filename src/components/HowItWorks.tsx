import { MessageSquare, Zap, Filter, Calendar, CheckSquare, RefreshCw, Heart } from "lucide-react";
import { StepItem } from "../types";

interface HowItWorksProps {
  sectionLabel?: string;
  title?: string;
  subtitle?: string;
  steps?: StepItem[];
}

export default function HowItWorks({ sectionLabel, title, subtitle, steps: customSteps }: HowItWorksProps) {
  const steps = customSteps || [
    {
      number: 1,
      title: "O paciente entra em contato",
      subtitle: "Nenhuma mensagem fica esquecida.",
      icon: "message",
    },
    {
      number: 2,
      title: "Atendimento imediato",
      subtitle: "O paciente recebe retorno instantaneamente.",
      icon: "zap",
    },
    {
      number: 3,
      title: "Qualificação",
      subtitle: "As informações importantes são organizadas automaticamente.",
      icon: "filter",
    },
    {
      number: 4,
      title: "Agendamento",
      subtitle: "O paciente é direcionado para o próximo passo.",
      icon: "calendar",
    },
    {
      number: 5,
      title: "Confirmação",
      subtitle: "Lembretes reduzem faltas e esquecimentos.",
      icon: "confirm",
    },
    {
      number: 6,
      title: "Recuperação",
      subtitle: "Pacientes que sumiram voltam para a conversa.",
      icon: "recover",
    },
    {
      number: 7,
      title: "Relacionamento",
      subtitle: "Sua clínica continua presente mesmo após o atendimento.",
      icon: "heart",
    },
  ];

  const getIcon = (icon: string) => {
    switch (icon) {
      case "message":
        return <MessageSquare className="h-5 w-5 text-emerald-600" />;
      case "zap":
        return <Zap className="h-5 w-5 text-emerald-600 fill-emerald-600/10" />;
      case "filter":
        return <Filter className="h-5 w-5 text-emerald-600" />;
      case "calendar":
        return <Calendar className="h-5 w-5 text-emerald-600" />;
      case "confirm":
        return <CheckSquare className="h-5 w-5 text-emerald-600" />;
      case "recover":
        return <RefreshCw className="h-5 w-5 text-emerald-600" />;
      case "heart":
        return <Heart className="h-5 w-5 text-emerald-600 fill-emerald-600/10" />;
      default:
        return <MessageSquare className="h-5 w-5 text-emerald-600" />;
    }
  };

  return (
    <section id="funcionamento" className="bg-[#FAFBFD] py-12 sm:py-20 border-b border-gray-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Title Section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-bold text-brand-green uppercase tracking-widest">
            {sectionLabel || "COMO FUNCIONA"}
          </p>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {title || "Um processo simples que gera resultados todos os dias."}
          </h2>
          <p className="mt-4 text-base text-gray-500 font-medium leading-relaxed">
            {subtitle || "Cada paciente recebe a atenção certa no momento certo."}
          </p>
          <div className="mt-4 h-1 w-16 bg-brand-green/20 mx-auto rounded-full" />
        </div>

        {/* 7 Steps Bento-Style Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.number}
              className="group relative flex flex-col items-start rounded-2xl bg-white p-6 border border-gray-100 shadow-xs hover:shadow-md transition-all duration-300 hover:border-emerald-100"
            >
              <div className="absolute top-4 right-4 text-3xl font-black text-gray-100 transition-colors group-hover:text-emerald-150">
                {String(step.number).padStart(2, "0")}
              </div>
              
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 transition-colors group-hover:bg-brand-green/10">
                {getIcon(step.icon)}
              </div>

              <h3 className="font-display text-base font-bold text-gray-900 leading-tight">
                {step.number}. {step.title}
              </h3>
              
              <p className="mt-2 text-xs leading-relaxed text-gray-500 font-medium">
                {step.subtitle}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
