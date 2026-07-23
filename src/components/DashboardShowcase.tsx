import { useState } from "react";
import { Check, Settings, MessageSquare, LayoutDashboard, Calendar, BarChart3, Users, Network, Bell, FileText } from "lucide-react";

interface DashboardShowcaseProps {
  onCtaClick: () => void;
  sectionLabel?: string;
  title?: string;
  description?: string;
  bullets?: string[];
}

export default function DashboardShowcase({ onCtaClick, sectionLabel, title, description, bullets }: DashboardShowcaseProps) {
  const [activeTab, setActiveTab] = useState("automacao");
  const resolvedBullets = bullets && bullets.length > 0 ? bullets : [
    "Atendimento imediato",
    "Qualificação automática",
    "Confirmação de consultas",
    "Reagendamento inteligente",
    "Recuperação de pacientes",
    "Acompanhamento pós-consulta"
  ];

  // Mock list of nodes for the flow builder
  const flowNodes = [
    {
      id: "welcome",
      type: "Gatilho",
      title: "Boas-vindas",
      desc: "Mensagem de boas-vindas enviada",
      badge: "Gatilho",
      badgeColor: "bg-emerald-100 text-emerald-800",
    },
    {
      id: "question",
      type: "Pergunta",
      title: "Pergunta",
      desc: "Qual especialidade você procura?",
      badge: "Entrada",
      badgeColor: "bg-indigo-100 text-indigo-800",
    },
    {
      id: "options",
      type: "Opções",
      title: "Opções de Menu",
      desc: "Psicologia | Pediatria | Terapia",
      badge: "Decisão",
      badgeColor: "bg-amber-100 text-amber-800",
    },
    {
      id: "schedule",
      type: "Agendamento",
      title: "Agendamento Inteligente",
      desc: "Verifica disponibilidade na agenda",
      badge: "Ação",
      badgeColor: "bg-purple-100 text-purple-800",
    },
    {
      id: "confirm",
      type: "Confirmação",
      title: "Confirmação",
      desc: "Envia confirmação e lembrete",
      badge: "Fim",
      badgeColor: "bg-rose-100 text-rose-800",
    },
  ];

  return (
    <section className="bg-white py-12 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-16 lg:grid-cols-12 lg:gap-20">
          
          {/* Left Column: Interactive Dashboard Flow Builder Mockup */}
          <div className="relative flex flex-col lg:col-span-7">
            
            {/* Browser Box mockup */}
            <div className="w-full flex-1 rounded-2xl border border-gray-150 bg-slate-50 text-left shadow-xl shadow-gray-200/45 overflow-hidden">
              
              {/* Browser Header / Top Bar */}
              <div className="flex h-11 items-center justify-between bg-white border-b border-gray-150 px-4">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>
                <div className="flex items-center gap-2 rounded-md bg-gray-100 px-10 py-1 text-[11px] text-gray-400 font-mono">
                  <span>app.devfunil.com.br</span>
                </div>
                <div className="w-12" />
              </div>

              {/* Main Content Pane (Sidebar + Canvas) */}
              <div className="flex h-[420px] bg-white">
                
                {/* Left Sidebar Menu */}
                <div className="w-40 shrink-0 border-r border-gray-100 bg-[#FAFBFD] p-3 flex flex-col gap-1">
                  
                  {/* Sidebar Brand Label */}
                  <div className="mb-4 px-2 py-1 flex items-center gap-1.5">
                    <div className="h-5 w-5 rounded bg-brand-green flex items-center justify-center text-white">
                      <MessageSquare className="h-3 w-3" />
                    </div>
                    <span className="text-[11px] font-bold text-gray-900">DevFunil</span>
                  </div>

                  {/* Sidebar Nav links */}
                  <button className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[10.5px] font-semibold text-gray-400 hover:bg-gray-100">
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    <span>Dashboard</span>
                  </button>
                  <button className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[10.5px] font-semibold text-gray-400 hover:bg-gray-100">
                    <Users className="h-3.5 w-3.5" />
                    <span>Atendimentos</span>
                  </button>
                  <button className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[10.5px] font-semibold text-gray-400 hover:bg-gray-100">
                    <Network className="h-3.5 w-3.5" />
                    <span>Conexões</span>
                  </button>
                  <button className="flex items-center gap-2 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[10.5px] font-bold text-brand-green">
                    <Settings className="h-3.5 w-3.5" />
                    <span>Automação</span>
                  </button>
                  <button className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[10.5px] font-semibold text-gray-400 hover:bg-gray-100">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Agendamentos</span>
                  </button>
                  <button className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[10.5px] font-semibold text-gray-400 hover:bg-gray-100">
                    <BarChart3 className="h-3.5 w-3.5" />
                    <span>Relatórios</span>
                  </button>
                </div>

                {/* Right Side Canvas (Flow Builder representation) */}
                <div className="flex-1 bg-[#F8FAFC] p-4.5 overflow-y-auto flex flex-col gap-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11.5px] font-bold text-gray-800">Fluxo de Atendimento</span>
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-brand-green">Ativo</span>
                  </div>

                  {/* Flow Builder Nodes list */}
                  <div className="flex flex-col gap-3 relative">
                    
                    {/* Vertical Connector line overlay */}
                    <div className="absolute left-6 top-3 bottom-3 w-[1.5px] bg-slate-200" />

                    {flowNodes.map((node) => (
                      <div
                        key={node.id}
                        className="relative z-10 flex items-center justify-between rounded-xl border border-gray-100 bg-white p-3 shadow-xs hover:shadow-sm hover:border-emerald-200 transition-all duration-200"
                      >
                        <div className="flex items-center gap-2.5">
                          {/* Circle check badge */}
                          <div className="flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-brand-green">
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          </div>
                          
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-gray-800 leading-tight">{node.title}</span>
                            <span className="text-[9px] text-gray-400 leading-none mt-0.5">{node.desc}</span>
                          </div>
                        </div>

                        {/* Node chip */}
                        <div className={`rounded px-1.5 py-0.5 text-[8px] font-bold ${node.badgeColor}`}>
                          {node.badge}
                        </div>
                      </div>
                    ))}
                  </div>

                </div>

              </div>
            </div>

            {/* Overlapping mobile lockscreen preview popup widget */}
            <div className="absolute -bottom-6 right-6 z-20 w-[180px] sm:w-[220px] rounded-2xl bg-black/90 p-2.5 text-white shadow-xl shadow-black/25">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[8.5px] font-semibold text-gray-400 font-mono">10:30 • Ativação</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div className="rounded-lg bg-white/10 p-2 border border-white/5 text-left">
                <div className="flex items-center gap-1.5">
                  <div className="h-4 w-4 rounded bg-brand-green/90 flex items-center justify-center text-white text-[7.5px] font-bold">
                    DF
                  </div>
                  <span className="text-[9.5px] font-bold text-white">DevFunil</span>
                </div>
                <p className="mt-1.5 text-[9px] leading-relaxed text-gray-300">
                  Lembrete: sua consulta é amanhã às 14:00. Confirma sua presença?
                </p>
                <div className="mt-1.5 flex gap-1">
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[7.5px] font-bold text-emerald-400 flex items-center gap-0.5">
                    <Check className="h-2 w-2" /> Sim, confirmo
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Copywriting copy bullet options and button */}
          <div className="flex flex-col justify-center text-left lg:col-span-5">
            
            {/* Tag Badge */}
            <div className="inline-flex max-w-fit items-center gap-1.5 rounded-full bg-emerald-100/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800 shadow-xs mb-6">
              {sectionLabel || "Transformação"}
            </div>

            {/* Title Heading */}
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl leading-tight">
              {title || "Imagine seu WhatsApp trabalhando mesmo quando sua equipe não está disponível."}
            </h2>

            {/* Description Text */}
            <p className="mt-4 text-sm leading-relaxed text-gray-600 font-medium">
              {description || "Enquanto você atende um paciente, o próximo já está sendo acompanhado automaticamente."}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-gray-500 font-medium">
              O DevFunil organiza, acompanha e automatiza cada etapa da jornada do paciente para que nenhuma oportunidade seja perdida.
            </p>

            {/* Checkmark Bullets Grid */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {resolvedBullets.map((bullet, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </div>
                  <span className="text-sm font-semibold text-gray-800">
                    {bullet}
                  </span>
                </div>
              ))}
            </div>

            {/* Main CTA component */}
            <div className="mt-8">
              <button
                onClick={onCtaClick}
                className="group relative inline-flex items-center gap-2.5 rounded-xl bg-brand-green px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-brand-green/25 transition-all duration-300 hover:bg-brand-green-dark hover:shadow-brand-green/35"
              >
                <svg
                  className="h-5 w-5 fill-current text-white transition-transform group-hover:rotate-12"
                  viewBox="0 0 24 24"
                >
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.458L0 24zm6.59-4.846c1.6.95 3.1 1.45 4.8 1.45 5.3 0 9.6-4.3 9.6-9.6 0-5.3-4.3-9.6-9.6-9.6-5.3 0-9.6 4.3-9.6 9.6 0 1.9.5 3.8 1.5 5.4l-.9 3.2 3.3-.9z" />
                </svg>
                Quero ver funcionando
              </button>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
