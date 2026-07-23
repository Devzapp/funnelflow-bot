import { useEffect, useState } from "react";
import avatar1 from "../assets/images/avatar-1.svg";
import avatar2 from "../assets/images/avatar-2.svg";
import avatar3 from "../assets/images/avatar-3.svg";
import { Check, MessageSquare, Calendar, RefreshCw, Zap, Bell, CheckSquare } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface HeroProps {
  onCtaClick: () => void;
  tagLabel?: string;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
}

interface ChatMessage {
  id: number;
  sender: "patient" | "bot";
  text: string;
  time: string;
}

export default function Hero({ onCtaClick, tagLabel, title, subtitle, ctaLabel }: HeroProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [step, setStep] = useState(0);
  const resolvedTagLabel = tagLabel || "Automação para Clínicas";
  const resolvedTitle = title || "";
  const resolvedSubtitle = subtitle || "";
  const resolvedCtaLabel = ctaLabel || "Quero ver funcionando";

  // Simulated WhatsApp Conversation Script
  const conversation: ChatMessage[] = [
    { id: 1, sender: "patient", text: "Olá! Gostaria de agendar uma consulta.", time: "11:30" },
    { id: 2, sender: "bot", text: "Olá! 🌟 Posso te ajudar a agendar sua consulta. Qual especialidade você procura?", time: "11:30" },
    { id: 3, sender: "patient", text: "Psicologia", time: "11:31" },
    { id: 4, sender: "bot", text: "Temos horários disponíveis:\n• Hoje às 14:00\n• Amanhã às 09:00\n• Amanhã às 15:00\n\nQual prefere?", time: "11:31" },
  ];

  useEffect(() => {
    let active = true;
    const timeouts: NodeJS.Timeout[] = [];

    const runSequence = () => {
      if (!active) return;
      
      // Reset conversation
      setMessages([]);
      setStep(0);

      const t1 = setTimeout(() => {
        if (!active) return;
        setMessages([conversation[0]]);
        setStep(1);
      }, 1000);
      timeouts.push(t1);

      const t2 = setTimeout(() => {
        if (!active) return;
        setMessages([conversation[0], conversation[1]]);
        setStep(2);
      }, 2500);
      timeouts.push(t2);

      const t3 = setTimeout(() => {
        if (!active) return;
        setMessages([conversation[0], conversation[1], conversation[2]]);
        setStep(3);
      }, 4500);
      timeouts.push(t3);

      const t4 = setTimeout(() => {
        if (!active) return;
        setMessages([conversation[0], conversation[1], conversation[2], conversation[3]]);
        setStep(4);
      }, 6000);
      timeouts.push(t4);
    };

    // Run first time
    runSequence();

    // Repeat cycle every 14 seconds
    const interval = setInterval(() => {
      runSequence();
    }, 14000);

    return () => {
      active = false;
      clearInterval(interval);
      timeouts.forEach(clearTimeout);
    };
  }, []);

  return (
    <section id="solucoes" className="relative overflow-hidden bg-gradient-to-b from-emerald-50/40 via-white to-white py-12 sm:py-20 lg:py-28">
      {/* Background radial glow */}
      <div className="absolute top-0 right-1/4 -z-10 h-96 w-96 rounded-full bg-emerald-100/30 blur-3xl" />
      <div className="absolute top-1/2 left-1/4 -z-10 h-72 w-72 rounded-full bg-brand-green/5 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          
          {/* Left Column: Copywriting and CTA */}
          <div className="flex flex-col text-left lg:col-span-6">
            
            {/* Tag Badge */}
            <div className="inline-flex max-w-fit items-center gap-1.5 rounded-full bg-emerald-100/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {resolvedTagLabel}
            </div>

            {/* Main Heading */}
            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl [@media(min-width:1150px)]:text-[3.35rem] leading-[1.1]">
              {resolvedTitle ? (
                <span className="text-gray-900">{resolvedTitle}</span>
              ) : (
                <>
                  Sua clínica perde pacientes <br className="hidden sm:inline" />
                  <span className="relative inline-block text-rose-600">
                    <span className="relative z-10 font-black">todos os dias sem perceber.</span>
                    <span className="absolute bottom-1 left-0 h-3 w-full bg-rose-100 -z-10 rounded-sm" />
                  </span>
                </>
              )}
            </h1>

            {/* Subheading */}
            <p className="mt-6 text-lg leading-relaxed text-gray-600">
              {resolvedSubtitle || "Enquanto sua equipe está ocupada atendendo, pacientes ficam sem resposta, esquecem consultas, abandonam orçamentos ou procuram outra clínica. O DevFunil acompanha toda a jornada do paciente pelo WhatsApp e transforma oportunidades perdidas em consultas agendadas."}
            </p>

            {/* Core Checkmarks List */}
            <div className="mt-8 flex flex-col gap-3.5">
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
                  <Check className="h-4.5 w-4.5" strokeWidth={3} />
                </div>
                <span className="text-base font-bold text-gray-800">
                  Atendimento inteligente.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
                  <Check className="h-4.5 w-4.5" strokeWidth={3} />
                </div>
                <span className="text-base font-bold text-gray-800">
                  Mais consultas.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-green/15 text-brand-green">
                  <Check className="h-4.5 w-4.5" strokeWidth={3} />
                </div>
                <span className="text-base font-bold text-gray-800">
                  Menos faltas.
                </span>
              </div>
            </div>

            {/* Main Hero CTA */}
            <div className="mt-10 flex flex-col sm:flex-row items-center gap-5">
              <button
                onClick={onCtaClick}
                className="group relative flex w-full sm:w-auto items-center justify-center gap-3.5 rounded-2xl bg-brand-green px-8 py-4.5 text-lg font-bold text-white shadow-xl shadow-brand-green/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-green-dark hover:shadow-brand-green/35 active:translate-y-0"
              >
                <svg
                  className="h-6 w-6 fill-current text-white transition-transform group-hover:rotate-12"
                  viewBox="0 0 24 24"
                >
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.458L0 24zm6.59-4.846c1.6.95 3.1 1.45 4.8 1.45 5.3 0 9.6-4.3 9.6-9.6 0-5.3-4.3-9.6-9.6-9.6-5.3 0-9.6 4.3-9.6 9.6 0 1.9.5 3.8 1.5 5.4l-.9 3.2 3.3-.9z" />
                </svg>
                {resolvedCtaLabel}
              </button>
            </div>

            {/* Social Proof Sub-row */}
            <div className="mt-8 flex items-center gap-4.5">
              <div className="flex -space-x-2.5">
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-white"
                  src={avatar1}
                  alt="Clinica Satisfeita"
                />
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-white"
                  src={avatar2}
                  alt="Médico Usuário"
                />
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-white"
                  src={avatar3}
                  alt="Dra. Satisfeita"
                />
                <img
                  className="inline-block h-8 w-8 rounded-full ring-2 ring-white"
                  src={avatar1}
                  alt="Dr. Clinico"
                />
              </div>
              <span className="text-sm font-semibold text-gray-500">
                <strong className="text-gray-900 font-bold">+1.500 clínicas</strong> já usam e recomendam
              </span>
            </div>

          </div>

          {/* Right Column: Dynamic Mobile Phone and Highlights */}
          <div className="relative flex justify-center lg:col-span-6">
            
            {/* The Floating Badges container */}
            <div className="relative w-[340px] shrink-0 sm:w-[420px] h-[550px]">
              
              {/* iPhone Mockup Body */}
              <div className="absolute left-1/2 top-11 -translate-x-1/2 z-10 w-[240px] sm:w-[260px] h-[480px] sm:h-[510px] rounded-[40px] bg-black p-3.5 shadow-2xl ring-12 ring-gray-900">
                
                {/* Speaker pill notch */}
                <div className="absolute top-6 left-1/2 -translate-x-1/2 w-24 h-5 rounded-full bg-black z-30 flex items-center justify-center">
                  <div className="w-10 h-1.5 rounded-full bg-gray-800" />
                </div>

                {/* iPhone screen content */}
                <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-[#efeae2]">
                  
                  {/* WhatsApp chat header */}
                  <div className="flex h-12 items-center bg-[#075e54] px-4 pt-4 text-white">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-emerald-600/80 flex items-center justify-center font-bold text-[9px]">
                        CB
                      </div>
                      <div className="flex flex-col text-left">
                        <span className="text-[10px] font-bold leading-tight">Clínica Bem Estar</span>
                        <span className="text-[7.5px] text-emerald-150">Online</span>
                      </div>
                    </div>
                  </div>

                  {/* WhatsApp Chat Message Flow Area */}
                  <div className="h-[calc(100%-48px)] overflow-y-auto px-2 py-3 flex flex-col gap-2">
                    <AnimatePresence>
                      {messages.map((msg) => (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 15, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.4 }}
                          className={`flex flex-col max-w-[85%] rounded-xl px-2.5 py-1.5 text-xs shadow-sm ${
                            msg.sender === "patient"
                              ? "self-end bg-[#d9fdd3] text-gray-900 rounded-tr-none"
                              : "self-start bg-white text-gray-900 rounded-tl-none"
                          }`}
                        >
                          <p className="whitespace-pre-line text-left leading-relaxed text-[10.5px]">
                            {msg.text}
                          </p>
                          <span className="text-[7.5px] text-gray-400 self-end mt-0.5 font-mono">
                            {msg.time}
                          </span>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {/* Simulating active response dots */}
                    {step % 2 === 1 && (
                      <div className="self-start bg-white rounded-xl rounded-tl-none px-3 py-2 text-xs shadow-sm max-w-[40%] flex items-center gap-1">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-500" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-500 delay-150" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-500 delay-300" />
                      </div>
                    )}
                  </div>

                </div>
              </div>

              {/* Floating Badge 1: Lembretes automáticos (Left Top) */}
              <div className="absolute top-18 -left-2 sm:-left-12 z-20 animate-float flex items-center gap-2.5 rounded-xl border border-gray-100 bg-white p-3 shadow-md shadow-gray-200/50">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                  <Bell className="h-4.5 w-4.5" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[11px] font-bold text-gray-900 leading-tight">Lembretes</span>
                  <span className="text-[9.5px] text-gray-500 font-medium">Automáticos</span>
                </div>
              </div>

              {/* Floating Badge 2: Recupera Patients (Left Bottom) */}
              <div className="absolute bottom-18 -left-2 sm:-left-12 z-20 animate-float [animation-delay:1.5s] flex items-center gap-2.5 rounded-xl border border-gray-100 bg-white p-3 shadow-md shadow-gray-200/50">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                  <RefreshCw className="h-4.5 w-4.5 animate-spin-slow" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[11px] font-bold text-gray-900 leading-tight">Recupera</span>
                  <span className="text-[9.5px] text-gray-500 font-medium">Pacientes faltosos</span>
                </div>
              </div>

              {/* Floating Badge 3: Responde na hora (Right Top) */}
              <div className="absolute top-10 -right-2 sm:-right-8 z-20 animate-float [animation-delay:0.8s] flex items-center gap-2.5 rounded-xl border border-gray-100 bg-white p-3 shadow-md shadow-gray-200/50">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                  <Zap className="h-4.5 w-4.5 fill-amber-500/20" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[11px] font-bold text-gray-900 leading-tight">Responde</span>
                  <span className="text-[9.5px] text-gray-500 font-medium">Instantaneamente</span>
                </div>
              </div>

              {/* Floating Badge 4: Agenda automática (Right Middle) */}
              <div className="absolute top-1/2 -translate-y-1/2 -right-6 sm:-right-14 z-20 animate-float [animation-delay:2.2s] flex items-center gap-2.5 rounded-xl border border-gray-100 bg-white p-3 shadow-md shadow-gray-200/50">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                  <Calendar className="h-4.5 w-4.5" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[11px] font-bold text-gray-900 leading-tight">Agenda</span>
                  <span className="text-[9.5px] text-gray-500 font-medium font-medium">Automática</span>
                </div>
              </div>

              {/* Floating Badge 5: Confirma Consultas (Right Bottom) */}
              <div className="absolute bottom-10 -right-2 sm:-right-8 z-20 animate-float [animation-delay:1.2s] flex items-center gap-2.5 rounded-xl border border-gray-100 bg-white p-3 shadow-md shadow-gray-200/50">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                  <CheckSquare className="h-4.5 w-4.5" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[11px] font-bold text-gray-900 leading-tight">Confirmação</span>
                  <span className="text-[9.5px] text-gray-500 font-medium">Automática</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
