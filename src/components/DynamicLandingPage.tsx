import { useState } from "react";
import { motion } from "motion/react";
import { 
  TrendingDown, 
  AlertTriangle, 
  Clock, 
  MessageSquare, 
  CheckCircle, 
  Zap, 
  ArrowRight,
  ShieldCheck,
  Award,
  Users,
  ChevronRight,
  Database
} from "lucide-react";
import { DynamicPage } from "../types";
import logoDevfunil from "../assets/images/logo-devzapp.svg";

// Dynamic icon mapper to convert database string keys into Lucide Components
function getIconComponent(iconName: string) {
  switch (iconName) {
    case "TrendingDown": return <TrendingDown className="h-6 w-6 text-rose-500" />;
    case "AlertTriangle": return <AlertTriangle className="h-6 w-6 text-amber-500" />;
    case "Clock": return <Clock className="h-6 w-6 text-blue-500" />;
    case "MessageSquare": return <MessageSquare className="h-6 w-6 text-emerald-500" />;
    case "CheckCircle": return <CheckCircle className="h-6 w-6 text-emerald-500" />;
    case "Zap": return <Zap className="h-6 w-6 text-amber-500" />;
    default: return <CheckCircle className="h-6 w-6 text-emerald-500" />;
  }
}

interface DynamicLandingPageProps {
  pageConfig: DynamicPage;
  onStartQuiz: () => void;
  onNavigateHome: () => void;
}

export default function DynamicLandingPage({ pageConfig, onStartQuiz, onNavigateHome }: DynamicLandingPageProps) {
  const [activeFAQ, setActiveFAQ] = useState<number | null>(null);

  // Determine if this is a health-focused niche to adjust vocabulary
  const nicheLower = (pageConfig.niche || pageConfig.slug || "").toLowerCase();
  const isHealth = nicheLower.includes("clin") || 
    nicheLower.includes("odont") || 
    nicheLower.includes("dent") || 
    nicheLower.includes("psic") || 
    nicheLower.includes("nutr") || 
    nicheLower.includes("derm") || 
    nicheLower.includes("saud") || 
    nicheLower.includes("estet") || 
    nicheLower.includes("fisi") || 
    nicheLower.includes("medic") || 
    nicheLower.includes("terap") || 
    nicheLower.includes("pediatr") || 
    nicheLower.includes("médic") || 
    nicheLower.includes("doctor");

  // Default reviews tailored to this niche
  const reviews = [
    {
      quote: `A automação de lembretes e triagem da DevZapp revolucionou nossa operação. Nossa agenda de ${pageConfig.niche} está sempre ativa e o tempo gasto respondendo contatos parados caiu pela metade.`,
      author: isHealth ? "Dra. Mariana G. Bastos" : "Mariana G. Bastos",
      role: isHealth ? "Diretora Clínica" : `Especialista em ${pageConfig.niche}`,
      metric: "-82% de faltas no mês"
    },
    {
      quote: `Os leads que vinham do tráfego pago antes esfriavam no processo manual. Com o bot humanizado e os roteiros da DevZapp, nossa conversão de primeiro contato subiu de 25% para quase 80%!`,
      author: isHealth ? "Dr. Roberto Albuquerque" : "Roberto Albuquerque",
      role: isHealth ? "Diretor Médico de Operações" : "Diretor Comercial / Growth",
      metric: "Dobro de conversão de leads"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-brand-green selection:text-slate-950 overflow-hidden relative">
      {/* Visual glowing backgrounds */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-gradient-to-b from-emerald-500/10 via-emerald-500/2 to-transparent blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-[800px] -left-40 w-96 h-96 rounded-full bg-emerald-600/5 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[140px] pointer-events-none -z-10" />

      {/* Modern Navigation Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl border-b border-slate-900 bg-slate-950/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-7 cursor-pointer" onClick={onNavigateHome}>
            <div className="h-10 flex items-center">
              <img
                src={logoDevfunil}
                alt="DevFunil Logo"
                className="h-6 sm:h-7 w-auto object-contain"
              />
            </div>
          </div>
          
          <button
            onClick={onStartQuiz}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 px-5 py-2.5 text-xs sm:text-sm font-black transition cursor-pointer"
          >
            Acessar Auditoria
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 sm:pb-28 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <div className="animate-fade-in space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-4 py-1.5 text-xs font-black text-emerald-400 uppercase tracking-widest border border-emerald-500/20">
            <Zap className="h-3.5 w-3.5 fill-emerald-400/20" />
            Especial para {pageConfig.niche}
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1] max-w-4xl mx-auto">
            {pageConfig.landing_title}
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {pageConfig.landing_subtitle}
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onStartQuiz}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-green hover:bg-emerald-400 hover:scale-102 active:scale-98 text-slate-950 px-8 py-4.5 text-sm sm:text-base font-black transition-all shadow-xl shadow-emerald-500/15 cursor-pointer"
            >
              {pageConfig.landing_cta}
              <ArrowRight className="h-5 w-5" />
            </button>
            
            <button
              onClick={onNavigateHome}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-850 px-8 py-4.5 text-xs sm:text-sm font-black text-slate-350 cursor-pointer transition"
            >
              Conhecer a DevZapp
            </button>
          </div>

          {/* Social Proof Badges */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3.5 text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-500" />
              Auditoria de faturamento inclusa
            </span>
            <span className="hidden sm:inline text-slate-800">•</span>
            <span className="flex items-center gap-1.5">
              <Award className="h-4.5 w-4.5 text-emerald-500" />
              +150k {isHealth ? "pacientes" : "clientes"} atendidos
            </span>
            <span className="hidden sm:inline text-slate-800">•</span>
            <span className="flex items-center gap-1.5">
              <Users className="h-4.5 w-4.5 text-emerald-500" />
              Desenvolvido para {pageConfig.target_audience}
            </span>
          </div>
        </div>
      </section>

      {/* The Crucial Pain Points of Niche */}
      <section className="py-20 bg-slate-900/40 border-y border-slate-900/60 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Os 3 furos invisíveis no fluxo de {pageConfig.niche}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Cada contato esquecido ou sem acompanhamento no WhatsApp é dinheiro jogado fora em campanhas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pageConfig.landing_pain_points.map((pt, i) => (
              <div 
                key={i} 
                className="bg-slate-900/90 border border-slate-850 p-6 rounded-3xl space-y-4 shadow-xl transition-all hover:border-slate-800 relative group overflow-hidden"
              >
                <div className="h-12 w-12 rounded-2xl bg-slate-950 flex items-center justify-center border border-slate-850 group-hover:border-slate-800 transition">
                  {getIconComponent(pt.icon)}
                </div>
                <h3 className="text-base font-extrabold text-white">{pt.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-medium">
                  {pt.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Custom Core Benefits mapped */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-16">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          <div className="lg:w-1/2 space-y-6">
            <span className="inline-flex h-9 items-center justify-center rounded-xl bg-emerald-500/10 px-3.5 text-[10px] font-black text-emerald-400 uppercase tracking-widest border border-emerald-500/20">
              Solução Definitiva
            </span>
            <h2 className="text-3xl font-black text-white tracking-tight leading-tight">
              Como funciona o ecossistema inteligente DevZapp?
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Diferente de sistemas básicos de envio que travam e parecem spam, a DevZapp foi desenhada especificamente para gerar o máximo de conversão de retorno para {pageConfig.target_audience}.
            </p>

            <div className="space-y-4 pt-2">
              {pageConfig.landing_benefits.map((bt, i) => (
                <div key={i} className="flex gap-4.5">
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shrink-0 text-emerald-400">
                    {getIconComponent(bt.icon)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">{bt.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {bt.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Visual Simulator UI Card */}
          <div className="lg:w-1/2 w-full">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-10 border-b border-slate-800/80 bg-slate-950 px-4 flex items-center justify-between text-xs text-slate-500 font-mono">
                <span>SIMULADOR_BOT_DEVZAPP.config</span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  ONLINE
                </span>
              </div>
              
              <div className="space-y-4 mt-8 font-sans">
                {/* Simulated bubbles */}
                <div className="flex gap-2.5 items-start">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center font-bold text-slate-950 text-xs shrink-0 font-display">
                    DZ
                  </div>
                  <div className="bg-slate-950 p-3.5 rounded-2xl rounded-tl-sm text-xs max-w-[85%] border border-slate-850 space-y-1">
                    <p className="text-slate-350">
                      Olá! Percebemos que você gostaria de informações sobre agendamento de consultas.
                    </p>
                    <p className="text-slate-400 italic text-[10px] border-t border-slate-900 pt-1 mt-1.5">
                      (Respondido automaticamente em 8 segundos)
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 items-start">
                  <div className="bg-emerald-500 text-slate-950 p-3.5 rounded-2xl rounded-tr-sm text-xs max-w-[80%] font-medium">
                    Sim! Gostaria de consultar os horários de esta semana, por favor.
                  </div>
                </div>

                <div className="flex gap-2.5 items-start animate-pulse">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center font-bold text-slate-950 text-xs shrink-0 font-display">
                    DZ
                  </div>
                  <div className="bg-indigo-950/20 border border-indigo-500/20 p-3.5 rounded-2xl rounded-tl-sm text-xs text-indigo-300 max-w-[85%]">
                    Digitando mensagem estratégica inteligente...
                  </div>
                </div>
              </div>

              {/* Automation micro script display */}
              <div className="mt-6 border-t border-slate-800/80 pt-6 space-y-2">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">
                  SCRIPT DE RESGATE RECOMENDADO:
                </span>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 font-mono text-[11px] text-slate-400 select-all leading-normal">
                  "{pageConfig.automations[1]?.script || "Olá! Gostaria de verificar os horários?"}"
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Testimonials */}
      <section className="py-20 bg-slate-900/20 border-t border-slate-900/60 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Aprovado por profissionais</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Veja os resultados práticos de agências e clínicas licenciadas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((rv, i) => (
              <div key={i} className="bg-slate-900/80 border border-slate-850 rounded-3xl p-6 sm:p-8 space-y-6 flex flex-col justify-between">
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed italic">
                  "{rv.quote}"
                </p>
                <div className="border-t border-slate-850/60 pt-4 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">{rv.author}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{rv.role}</p>
                  </div>
                  <span className="inline-flex rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20">
                    {rv.metric}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final Pre-footers */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <div className="bg-gradient-to-br from-emerald-500/10 via-slate-900 to-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-14 relative overflow-hidden space-y-6">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-emerald-500/5 blur-[80px] pointer-events-none" />
          
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight max-w-xl mx-auto leading-tight">
            Pronto para transformar seu WhatsApp em uma máquina de agendamentos?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
            Faça nossa auditoria online grátis agora mesmo. Em menos de 2 minutos você terá o diagnóstico de perda financeira {isHealth ? "do seu consultório" : "do seu negócio"} e os roteiros exatos para correção.
          </p>

          <div className="pt-4">
            <button
              onClick={onStartQuiz}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-green hover:bg-emerald-400 hover:scale-102 active:scale-98 text-slate-950 px-8 py-4.5 text-sm sm:text-base font-black transition-all shadow-xl shadow-emerald-500/15 cursor-pointer w-full sm:w-auto"
            >
              Iniciar Auditoria de {pageConfig.niche} Grátis
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Clean Footer margin */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-600 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} DevZapp. Todos os direitos reservados para {pageConfig.niche}.</p>
          <div className="flex items-center gap-2 text-[10px] text-slate-500 cursor-pointer hover:text-white transition" onClick={onNavigateHome}>
            <Database className="h-3 w-3 inline text-emerald-500" />
            Voltar para o Painel Principal
          </div>
        </div>
      </footer>
    </div>
  );
}
