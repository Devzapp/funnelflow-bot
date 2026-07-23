import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQItem } from "../types";

interface FAQProps {
  onCtaClick?: () => void;
  sectionLabel?: string;
  title?: string;
  items?: FAQItem[];
  ctaLabel?: string;
}

export default function FAQ({ onCtaClick, sectionLabel, title, items, ctaLabel }: FAQProps) {
  const faqItems: FAQItem[] = items && items.length > 0 ? items : [
    {
      id: "1",
      question: "O DevFunil substitui minha recepcionista?",
      answer: "Não. Ele automatiza tarefas repetitivas para que sua equipe possa focar no atendimento humano.",
    },
    {
      id: "2",
      question: "Preciso trocar meu número?",
      answer: "Não. Você continua utilizando seu WhatsApp normalmente.",
    },
    {
      id: "3",
      question: "É difícil configurar?",
      answer: "Não. A implementação é simples e acompanhada por nossa equipe.",
    },
    {
      id: "4",
      question: "Funciona para clínicas pequenas?",
      answer: "Sim. Clínicas de todos os tamanhos podem utilizar a plataforma.",
    },
    {
      id: "5",
      question: "Posso personalizar os atendimentos?",
      answer: "Sim. Cada clínica possui necessidades diferentes e os fluxos podem ser adaptados.",
    },
  ];

  const [openId, setOpenId] = useState<string | null>(null);

  const toggleAccordion = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="bg-white py-12 sm:py-20 border-b border-gray-100">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            {sectionLabel || "FAQ"}
          </p>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {title || "Perguntas frequentes"}
          </h2>
          <div className="mt-4 h-1 w-16 bg-brand-green/20 mx-auto rounded-full" />
        </div>

        {/* Centered Accordion list */}
        <div className="flex flex-col gap-4 max-w-3xl mx-auto">
          {faqItems.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-gray-150 bg-[#FAFBFD] transition-all duration-300 hover:border-emerald-100"
              >
                <button
                  onClick={() => toggleAccordion(item.id)}
                  className="flex w-full items-center justify-between p-5 text-left font-display text-sm sm:text-base font-bold text-gray-900 focus:outline-hidden"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                     className={`h-5 w-5 shrink-0 text-gray-400 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-brand-green" : ""
                    }`}
                  />
                </button>
                
                <div
                  className={`overflow-hidden transition-all duration-350 ${
                    isOpen ? "max-h-[160px] border-t border-gray-100 bg-white" : "max-h-0"
                  }`}
                >
                  <p className="p-5 text-xs sm:text-sm leading-relaxed text-gray-500 font-medium font-sans">
                    {item.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Action Button with requested high spacing (mt-20) */}
        {onCtaClick && (
          <div className="mt-20 flex justify-center">
            <button
              onClick={onCtaClick}
              className="group relative inline-flex items-center gap-3.5 rounded-2xl bg-brand-green px-8 py-4.5 text-base sm:text-lg font-bold text-white shadow-xl shadow-brand-green/35 transition-all duration-300 hover:scale-103 hover:bg-brand-green-dark hover:shadow-brand-green/45 active:scale-98"
            >
              <svg
                className="h-5.5 w-5.5 fill-current text-white transition-transform group-hover:rotate-12"
                viewBox="0 0 24 24"
              >
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.458L0 24zm6.59-4.846c1.6.95 3.1 1.45 4.8 1.45 5.3 0 9.6-4.3 9.6-9.6 0-5.3-4.3-9.6-9.6-9.6-5.3 0-9.6 4.3-9.6 9.6 0 1.9.5 3.8 1.5 5.4l-.9 3.2 3.3-.9z" />
              </svg>
              {ctaLabel || "Quero ver funcionando"}
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
