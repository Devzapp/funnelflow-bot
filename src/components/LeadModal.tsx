import { useState, useEffect, useRef, FormEvent } from "react";
import { X, Send, Check, Phone, User, Activity, MoreVertical } from "lucide-react";

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  siteSlug?: string;
  siteNiche?: string;
}

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  time: string;
  isOptionList?: boolean;
  options?: { id: string; title: string; subtitle?: string }[];
}

type ChatStatus = "asking_name" | "asking_clinic" | "asking_flow" | "asking_email" | "simulation_complete";

export default function LeadModal({ isOpen, onClose, siteSlug, siteNiche }: LeadModalProps) {
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  // Lead info states
  const [userName, setUserName] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [flowOption, setFlowOption] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [chatStatus, setChatStatus] = useState<ChatStatus>("asking_name");

  const whatsappNumber = "5511969695803";
  const resolvedLabel = (siteNiche || siteSlug || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
  const isHealth = ["clin", "odont", "dent", "psic", "nutr", "derm", "saud", "estet", "fisi", "medic", "terap", "pediatr", "doctor"]
    .some((term) => resolvedLabel.includes(term));
  const businessLabel = siteNiche || siteSlug || (isHealth ? "clínica" : "negócio");
  const businessLabelCapitalized = businessLabel
    ? businessLabel.charAt(0).toUpperCase() + businessLabel.slice(1)
    : "Negócio";
  const normalizedSiteSlug = (siteSlug || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .trim();
  const whatsappMessage = `Olá tenho uma ${businessLabel || normalizedSiteSlug || "clinica"} e quero saber mais como a DevFunil pode ajudar.`;
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages, isTyping]);

  // Restart chat on modal open
  useEffect(() => {
    if (isOpen) {
      setUserName("");
      setClinicName("");
      setFlowOption("");
      setUserEmail("");
      setChatStatus("asking_name");
      setIsTyping(true);

      const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      setTimeout(() => {
        setIsTyping(false);
        setChatMessages([
          {
            id: "greeting",
            sender: "bot",
            text: `Olá! 🌟 Sou o assistente virtual da *DevFunil*.\n\nEstou aqui para criar uma simulação em tempo real personalizada para a sua rotina em *${businessLabel}*. Para começar, me diga: qual é o seu *nome completo*?`,
            time: currentTime,
          },
        ]);
      }, 1000);
    } else {
      setChatMessages([]);
      setUserInput("");
      setIsTyping(false);
    }
  }, [isOpen]);

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    submitTextMsg(userInput.trim());
  };

  const submitTextMsg = (text: string) => {
    const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsgId = Date.now().toString();

    // 1. Add user message
    setChatMessages((prev) => [
      ...prev,
      { id: userMsgId, sender: "user", text, time: currentTime },
    ]);
    setUserInput("");
    setIsTyping(true);

    // 2. State-machine step handler
    setTimeout(() => {
      setIsTyping(false);
      const botMsgTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      switch (chatStatus) {
        case "asking_name": {
          setUserName(text);
          setChatMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              sender: "bot",
              text: `Muito prazer, *${text}*! 😊\n\nAgora me conte: qual é o *nome do seu ${isHealth ? "clínica/consultório" : "negócio"}*?`,
              time: botMsgTime,
            },
          ]);
          setChatStatus("asking_clinic");
          break;
        }

        case "asking_clinic": {
          setClinicName(text);
          setChatMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              sender: "bot",
              text: `Que excelente! Com ${isHealth ? "a clínica" : "o negócio"} *${text}* identificad${isHealth ? "a" : "o"}, preparamos as automações exclusivas para o WhatsApp.\n\nSelecione no menu de opções abaixo qual fluxo você deseja testar agora na simulação:`,
              time: botMsgTime,
            },
            {
              id: (Date.now() + 1).toString(),
              sender: "bot",
              text: "📋 MENU DE AUTOMACIÕES DO WHATSAPP",
              time: botMsgTime,
              isOptionList: true,
              options: isHealth
                ? [
                  { id: "opt1", title: "📅 Confirmar Consultas", subtitle: "Lembretes e confirmação por lista para reduzir faltas" },
                  { id: "opt2", title: "🚀 Agendamento Automático 24h", subtitle: "O paciente agenda consultas do começo ao fim sozinho" },
                  { id: "opt3", title: "🔄 Recuperação de Pacientes", subtitle: "Acompanhamento proativo de quem faltou ou sumiu" },
                  { id: "opt4", title: "💬 Pós-consulta & Pesquisa", subtitle: "Garante satisfação ativa e incentiva avaliação no Google" }
                ]
                : [
                  { id: "opt1", title: "📅 Confirmação de Agendamentos", subtitle: "Lembretes automáticos para reduzir desistências" },
                  { id: "opt2", title: "🚀 Atendimento Automático 24h", subtitle: "Respostas instantâneas e qualificação de leads" },
                  { id: "opt3", title: "🔄 Recuperação de Clientes", subtitle: "Reativação de contatos que esfriaram" },
                  { id: "opt4", title: "💬 Pós-atendimento & Pesquisa", subtitle: "Satisfação ativa e avaliações no Google" }
                ]
            }
          ]);
          setChatStatus("asking_flow");
          break;
        }

        case "asking_flow": {
          // If they typed manually instead of clicking, we accept it as flowOption name
          setFlowOption(text);
          setChatMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              sender: "bot",
              text: `Excelente escolha! Menus de opções do WhatsApp respondem de forma ágil e aumentam o fechamento de consultas em até 85%.\n\nPara finalizar e ativarmos sua demonstração personalizada: informe o seu *E-mail Principal de Trabalho* (Ex: contato@suaclinica.com.br):`,
              time: botMsgTime,
            },
          ]);
          setChatStatus("asking_email");
          break;
        }

        case "asking_email": {
          setUserEmail(text);
          setChatMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              sender: "bot",
              text: `🎉 *PERFEITO!* Simulação concluída com sucesso, *${userName}*!\n\nAcabamos de registrar as credenciais :\n🔹 Nome: *${userName}*\n🔹 ${isHealth ? "Clínica" : "Negócio"}: *${clinicName}*\n🔹 E-mail: *${text}*\n🔹 Fluxo Escolhido: *${flowOption || "Agendamento Inteligente"}*\n\nParabéns! Seu ${isHealth ? "consultório" : "negócio"} está pronto para aumentar os agendamentos e eliminar os furos na agenda com a DevFunil. 🏥✨`,
              time: botMsgTime,
            },
          ]);
          setChatStatus("simulation_complete");
          break;
        }

        default: {
          setChatMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              sender: "bot",
              text: `Sua simulação para a *${clinicName}* já está confirmada! Deseja falar com um de nossos consultores de implantação oficial? É só clicar no botão QUERO UMA DEMONSTRAÇÃO abaixo.`,
              time: botMsgTime,
            },
          ]);
          break;
        }
      }
    }, 1100);
  };

  const handleSelectOptionFromMenu = (optionTitle: string) => {
    setFlowOption(optionTitle);
    submitTextMsg(optionTitle);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-subtle">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-gray-150 bg-white shadow-2xl transition-all duration-300">
        
        {/* Real-time WhatsApp Top bar Header */}
        <div className="flex items-center justify-between bg-[#075e54] text-white px-4 py-3.5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-75 text-white border-2 border-emerald-500/25">
              <Activity className="h-5 w-5 text-emerald-100" />
              {/* Online indicator badge */}
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-white bg-emerald-450" />
            </div>
            
            <div className="text-left">
                <h3 className="text-sm font-bold leading-tight font-sans">Simulador DevFunil</h3>
                <p className="text-[10px] text-emerald-150 font-medium">Assistente de {businessLabel} • Online</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button className="text-emerald-100 hover:text-white transition-colors">
              <Phone className="h-4 w-4" />
            </button>
            <button className="text-emerald-100 hover:text-white transition-colors">
              <MoreVertical className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors ml-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Info banner helper */}
        <div className="bg-slate-50 border-b border-gray-100 px-4 py-2 flex items-center justify-between">
          <span className="text-[10px] text-gray-500 font-bold tracking-tight uppercase flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-green relative inline-block shrink-0" />
            Interativo • Teste sua rotina
          </span>
          <span className="text-[10px] bg-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded-sm">
            WhatsApp API
          </span>
        </div>

        {/* WhatsApp Chat messages feed background pattern */}
        <div 
          ref={chatContainerRef}
          className="h-[360px] overflow-y-auto px-4 py-5 flex flex-col gap-3.5"
          style={{
            backgroundColor: "#eae6df",
            backgroundImage: "radial-gradient(#d5d1c9 1px, transparent 1px)",
            backgroundSize: "20px 20px"
          }}
        >
          {chatMessages.map((msg) => (
            <div key={msg.id} className="flex flex-col">
              
              {/* Standard Message bubble (Bot or User) */}
              <div
                className={`group relative flex flex-col max-w-[85%] rounded-xl px-3.5 py-2 text-xs shadow-xs tracking-normal select-text ${
                  msg.sender === "user"
                    ? "self-end bg-[#d9fdd3] text-gray-900 rounded-tr-none"
                    : "self-start bg-white text-gray-900 rounded-tl-none border border-black/5"
                }`}
              >
                <p className="text-left font-sans leading-relaxed text-[11.5px] whitespace-pre-wrap">
                  {/* Clean up basic markdown markers for display */}
                  {msg.text.split("\n").map((line, idx) => {
                    // Simple replacement for bold tags
                    let formattedLine = line;
                    const matches = line.match(/\*(.*?)\*/g);
                    if (matches) {
                      matches.forEach((m) => {
                        const word = m.slice(1, -1);
                        formattedLine = formattedLine.replace(m, `<strong>${word}</strong>`);
                      });
                    }
                    return (
                      <span key={idx} className="block" dangerouslySetInnerHTML={{ __html: formattedLine }} />
                    );
                  })}
                </p>
                <span className="text-[8.5px] text-gray-400 self-end mt-1.5 font-mono select-none">
                  {msg.time}
                </span>
              </div>

              {/* Special interactive WhatsApp "Lista de Opções" Menu */}
              {msg.isOptionList && msg.options && chatStatus === "asking_flow" && (
                <div className="self-start mt-2 w-full max-w-[90%] rounded-xl border border-[#054c44]/15 bg-white shadow-md overflow-hidden">
                  <div className="bg-[#054c44]/5 px-3.5 py-2.5 border-b border-gray-150 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[#054c44] uppercase tracking-wider">Ver Menu de Opções</span>
                    <span className="h-2 w-2 rounded-full bg-[#128c7e]" />
                  </div>
                  
                  {/* Option Items */}
                  <div className="flex flex-col divide-y divide-gray-100">
                    {msg.options.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleSelectOptionFromMenu(option.title)}
                        className="w-full text-left p-3.5 hover:bg-slate-50 transition-colors flex items-start gap-3 group"
                      >
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-gray-300 group-hover:border-emerald-500 group-hover:bg-emerald-50 text-emerald-600">
                          <Check className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={3} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-900 group-hover:text-emerald-800 leading-snug">
                            {option.title}
                          </p>
                          {option.subtitle && (
                            <p className="text-[9.5px] text-gray-500 mt-0.5 leading-snug">
                              {option.subtitle}
                            </p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="bg-slate-50 p-2 text-center text-[10px] text-gray-400 font-medium">
                    Toque em um item para enviar e simular
                  </div>
                </div>
              )}

            </div>
          ))}

          {/* Typing dots */}
          {isTyping && (
            <div className="self-start bg-white rounded-xl rounded-tl-none px-4 py-2.5 shadow-xs border border-black/5 flex items-center gap-1.5 w-18">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#128c7e]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#128c7e] delay-150" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#128c7e] delay-300" />
            </div>
          )}
        </div>

        {/* Real-time Message Input Block */}
        <div className="bg-[#f0f2f5] p-3 border-t border-gray-200">
          
          {/* Quick interactive suggestions based on step to keep user moving */}
          <div className="scrollbar-none mb-3.5 flex gap-2 overflow-x-auto pb-1 text-left">
            {chatStatus === "asking_name" && (
              <>
                <button
                  type="button"
                  onClick={() => submitTextMsg(isHealth ? "Dr. Henrique" : "Henrique Silva")}
                  className="rounded-full bg-white border border-gray-200 px-3 py-1 font-sans text-xs font-semibold text-gray-700 hover:bg-slate-50 active:scale-95 transition-all shadow-xs shrink-0"
                >
                  {isHealth ? "\"Dr. Henrique\"" : "\"Henrique Silva\""}
                </button>
                <button
                  type="button"
                  onClick={() => submitTextMsg(isHealth ? "Dra. Beatriz Santos" : "Beatriz Santos")}
                  className="rounded-full bg-white border border-gray-200 px-3 py-1 font-sans text-xs font-semibold text-gray-700 hover:bg-slate-50 active:scale-95 transition-all shadow-xs shrink-0"
                >
                  {isHealth ? "\"Dra. Beatriz Santos\"" : "\"Beatriz Santos\""}
                </button>
              </>
            )}
            {chatStatus === "asking_clinic" && (
              <>
                <button
                  type="button"
                  onClick={() => submitTextMsg(isHealth ? "Clínica Sorriso Clean" : `${businessLabelCapitalized} Prime`)}
                  className="rounded-full bg-white border border-gray-200 px-3 py-1 font-sans text-xs font-semibold text-gray-700 hover:bg-slate-50 active:scale-95 transition-all shadow-xs shrink-0"
                >
                  {isHealth ? "\"Clínica Sorriso Clean\"" : `"${businessLabelCapitalized} Prime"`}
                </button>
                <button
                  type="button"
                  onClick={() => submitTextMsg(isHealth ? "Consultório Dr. Henrique" : `${businessLabelCapitalized} Elite`)}
                  className="rounded-full bg-white border border-gray-200 px-3 py-1 font-sans text-xs font-semibold text-gray-700 hover:bg-slate-50 active:scale-95 transition-all shadow-xs shrink-0"
                >
                  {isHealth ? "\"Consultório Dr. Henrique\"" : `"${businessLabelCapitalized} Elite"`}
                </button>
              </>
            )}
            {chatStatus === "asking_flow" && (
              <>
                <span className="text-[10px] text-gray-400 font-bold self-center px-1">Escolha uma opção no menu acima ☝</span>
              </>
            )}
            {chatStatus === "asking_email" && (
              <>
                <button
                  type="button"
                  onClick={() => submitTextMsg("contato@suaclinica.com.br")}
                  className="rounded-full bg-white border border-gray-200 px-3 py-1 font-sans text-xs font-semibold text-gray-700 hover:bg-slate-50 active:scale-95 transition-all shadow-xs shrink-0"
                >
                  "contato@suaclinica.com.br"
                </button>
                <button
                  type="button"
                  onClick={() => submitTextMsg("financeiro@clinicaexemplo.com.br")}
                  className="rounded-full bg-white border border-gray-200 px-3 py-1 font-sans text-xs font-semibold text-gray-700 hover:bg-slate-50 active:scale-95 transition-all shadow-xs shrink-0"
                >
                  "financeiro@clinicaexemplo.com.br"
                </button>
              </>
            )}
            {chatStatus === "simulation_complete" && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-brand-green font-bold px-1 py-0.5 bg-emerald-50 rounded-sm">
                  Simulação de {businessLabel} finalizada com sucesso! 🚀
                </span>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-200/50 ring-1 ring-emerald-200 hover:bg-[#1EBE5B] active:scale-95 transition-all animate-pulse"
                >
                  💬 Falar agora com um consultor de {businessLabelCapitalized}
                </a>
              </div>
            )}
          </div>

          <form onSubmit={handleSendMessage} className="flex gap-2.5 items-center">
            <div className="flex-1 bg-white rounded-xl shadow-xs border border-gray-200/85 px-3 py-1.5 flex items-center justify-between text-left">
              <input
                type="text"
                disabled={chatStatus === "asking_flow" || chatStatus === "simulation_complete"}
                placeholder={
                  chatStatus === "asking_flow"
                    ? "Selecione uma opção acima..."
                    : chatStatus === "simulation_complete"
                    ? "Demonstração concluída!"
                    : "Digite uma mensagem..."
                }
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                className="w-full text-xs font-sans text-gray-900 border-none bg-transparent h-7 focus:outline-hidden placeholder:text-gray-400 leading-normal"
              />
            </div>
            
            <button
              type="submit"
              disabled={!userInput.trim() || chatStatus === "asking_flow"}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-200 text-white ${
                !userInput.trim() || chatStatus === "asking_flow"
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-[#128c7e] hover:bg-[#075e54] active:scale-95"
              }`}
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>

          {/* Bottom helper */}
          {chatStatus === "simulation_complete" && (
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setUserName("");
                  setClinicName("");
                  setFlowOption("");
                  setUserEmail("");
                  setChatStatus("asking_name");
                  setChatMessages([]);
                  setIsTyping(true);
                  const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                  setTimeout(() => {
                    setIsTyping(false);
                    setChatMessages([
                      {
                        id: Date.now().toString(),
                        sender: "bot",
                        text: "Olá! 🌟 Sou o assistente virtual da *DevFunil*.\n\nEstou aqui para criar uma simulação em tempo real personalizada para a sua rotina. Para começar, me diga: qual é o seu *nome completo*?",
                        time: currentTime,
                      }
                    ]);
                  }, 800);
                }}
                className="w-full text-center py-2.5 text-xs text-brand-green bg-white hover:bg-emerald-50 rounded-lg border border-emerald-100 font-bold transition-colors"
              >
                🔁 Simular Novamente
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
