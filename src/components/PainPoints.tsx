import { Clock, CalendarRange, Ban, Moon, Sparkles, AlertCircle } from "lucide-react";
import { PainPointItem } from "../types";
import { motion } from "motion/react";

interface PainPointsProps {
  sectionLabel?: string;
  title?: string;
  highlight?: string;
  items?: PainPointItem[];
}

export default function PainPoints({ sectionLabel, title, highlight, items }: PainPointsProps) {
  const painPoints: PainPointItem[] = items || [
    {
      id: "no-response",
      title: "Sem resposta imediata",
      description: "Pacientes enviam mensagem, demoram a receber retorno e acabam agendando com a concorrência.",
      icon: "alert",
    },
    {
      id: "no-confirm",
      title: "Consultas esquecidas",
      description: "Consultas são esquecidas por falta de confirmação automática. Janelas ociosas na sua agenda.",
      icon: "calendar",
    },
    {
      id: "no-followup",
      title: "Orçamentos sem acompanhamento",
      description: "Orçamentos de procedimentos e planos de tratamento ficam sem acompanhamento e acabam frios.",
      icon: "ban",
    },
    {
      id: "after-hours",
      title: "Mensagens fora de hora",
      description: "Mensagens chegam fora do horário comercial (noite e finais de semana) e ficam sem nenhum tipo de atendimento.",
      icon: "moon",
    },
    {
      id: "overloaded",
      title: "Equipe sobrecarregada",
      description: "A equipe de recepção fica sobrecarregada com dezenas de tarefas diárias chatas e repetitivas de confirmações manuais.",
      icon: "sparkles",
    },
    {
      id: "vanished",
      title: "Pacientes desaparecidos",
      description: "Pacientes somem e desaparecem sem que ninguém faça contato ativo novamente para tentar reatar.",
      icon: "clock",
    },
  ];

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "clock":
        return <Clock className="h-6 w-6 text-rose-600" />;
      case "calendar":
        return <CalendarRange className="h-6 w-6 text-rose-600" />;
      case "moon":
        return <Moon className="h-6 w-6 text-rose-600" />;
      case "sparkles":
        return <Sparkles className="h-6 w-6 text-rose-600" />;
      case "alert":
        return <AlertCircle className="h-6 w-6 text-rose-600" />;
      default:
        return <Ban className="h-6 w-6 text-rose-600" />;
    }
  };

  return (
    <section className="bg-[#FAFBFD] py-12 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Title Group */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <p className="text-xs font-bold text-rose-600 uppercase tracking-widest">
            {sectionLabel || "O problema não é a falta de pacientes."}
          </p>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {title ? (
              <span>{title}</span>
            ) : (
              <>
                É a quantidade de oportunidades que sua <br className="hidden sm:inline" />
                <span className="text-rose-600">{highlight || "clínica perde diariamente."}</span>
              </>
            )}
          </h2>
          <div className="mt-4 h-1 w-16 bg-rose-500/20 mx-auto rounded-full" />
        </div>

        {/* 6 Grid Cards */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {painPoints.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: idx * 0.1, ease: "easeOut" }}
              className="group relative flex flex-col items-start rounded-2xl border border-gray-100 bg-white p-7.5 shadow-sm transition-all duration-300 hover:scale-101 hover:border-rose-100 hover:shadow-xl hover:shadow-rose-500/5"
            >
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-rose-50 transition-colors group-hover:bg-rose-100">
                {getIcon(item.icon)}
              </div>
              
              <h3 className="font-display text-lg font-bold text-gray-900 transition-colors group-hover:text-rose-600">
                {item.title}
              </h3>
              
              <p className="mt-3.5 text-sm leading-relaxed text-gray-500 font-medium">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
